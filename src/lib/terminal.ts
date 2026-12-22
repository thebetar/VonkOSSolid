import { FitAddon } from '@xterm/addon-fit';
import { ImageAddon } from '@xterm/addon-image';
import { type IDecoration, type IDisposable, Terminal } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';

import { getPrompt, getScriptsPrompt, getWelcomeText, os } from '@/data/os';
import {
	color,
	formatColumns,
	heading,
	muted,
	type Style,
	setWrapWidth,
	visibleLength,
} from '@/lib/ansi';
import { canReplayBoot, markBooted, playBoot, shouldPlayBoot } from '@/lib/boot';
import { openInNewTab, syncUrlForCommand, triggerDownload } from '@/lib/browser';
import { type CommandResult, runCommand, type ScrollTarget } from '@/lib/commands';
import { withHelpTip } from '@/lib/commands/helpers';
import { evalScriptsLine, exitScriptsRepl, isScriptsReplActive } from '@/lib/commands/scripts';
import { candidateLabel, completeLine, completionReplacement } from '@/lib/completion';
import {
	applyCookieChoice,
	cookiePromptLines,
	enableAnalyticsIfAllowed,
	getCookieChoice,
	parseCookieAnswer,
} from '@/lib/consent';
import { TERMINAL_FONT_FAMILY, waitForTerminalFont } from '@/lib/font';
import { setCwd } from '@/lib/fs';
import { type CommandHistory, replHistory, shellHistory } from '@/lib/history';
import { type BrowsableLines, LineBrowser } from '@/lib/line-browser';
import {
	ARROW_RIGHT,
	createLineInput,
	handleLineInputKey,
	hideSuggestion,
	isOnSuggestion,
	type LineInputKey,
	moveCursorTo,
	replaceLine,
	resetLineInput,
	restoreLine,
	showSuggestion,
} from '@/lib/line-input';
import { pathToCommand } from '@/lib/routes';
import { suggestCommands, suggestFromHistory } from '@/lib/suggestions';
import {
	buildInlineImageSequence,
	imageDisplaySize,
	imageNaturalSize,
	imageSrcFromLine,
	imageUrlToPngBase64,
	isImageLine,
	isMobileLayout,
	mountInlineImage,
	type TerminalViewport,
} from '@/lib/terminal-image';
import { setTerminalSize } from '@/lib/terminal-size';
import { applyThemeToDocument, getTheme, onThemeChange } from '@/lib/theme';
import { attachTouchScroll } from '@/lib/touch-scroll';
import { isMobileViewport } from '@/lib/viewport';

const DESKTOP_FONT_SIZE = 15;
const MOBILE_FONT_SIZE = 12;
const SCROLLBACK_LINES = 5000;

/** Wait this long after the last resize event before re-rendering the last page. */
const RESIZE_DEBOUNCE_MS = 180;
/** Only re-render the last page when the width changed by at least this many columns. */
const RESIZE_REPLAY_MIN_COLS = 4;

/** Mobile DOM images span this fraction of the terminal width. */
const DOM_IMAGE_WIDTH_FRACTION = 0.92;
const DOM_IMAGE_MIN_COLS = 8;

/** Erase the screen and scrollback, then move the cursor home. */
const CLEAR_SCREEN = '\x1b[2J\x1b[3J\x1b[H';

/** Command shown after leaving the scripts REPL. */
const SCRIPTS_EXIT_COMMAND = 'scripts help';

/** Directories in the Tab completion list, like `ls` colours them. */
const directoryStyle: Style = (text) => color.bold(color.brightBlue(text));

export interface TerminalMount {
	screen: HTMLElement;
}

function preferredFontSize(): number {
	return isMobileViewport() ? MOBILE_FONT_SIZE : DESKTOP_FONT_SIZE;
}

/** Interactive xterm session with an inline prompt. */
export class TerminalSession {
	private readonly term: Terminal;
	private readonly fitAddon = new FitAddon();
	private readonly screen: HTMLElement;
	private readonly lineInput = createLineInput();
	private readonly lineBrowser = new LineBrowser();
	private readonly onData: IDisposable;
	private readonly detachTouchScroll: () => void;
	private readonly unsubscribeTheme: () => void;
	private readonly imageDecorations: IDecoration[] = [];
	/** True while a command runs; input is ignored unless a line is awaited. */
	private busy = true;
	/** Set while waiting for a line of input (e.g. the cookie prompt). */
	private lineWaiter: ((line: string) => void) | null = null;
	/** Last page-producing command, re-rendered when the terminal width changes. */
	private lastPrintCommand: string | null = null;
	private lastCols = 0;
	private resizeTimer = 0;
	/** Text a phone keyboard is still composing; xterm sends it once the word is finished. */
	private composing = '';
	/** The current tap or click started on the suggestion. */
	private pressedSuggestion = false;
	/** The last key was a Tab that could not complete any further; another Tab lists the options. */
	private tabPending = false;
	/** Set while the boot screen plays; any key or tap aborts it. */
	private bootSkip: AbortController | null = null;
	/** xterm is attached to the page (after the font loaded). */
	private opened = false;
	private disposed = false;

	constructor(mount: TerminalMount) {
		this.screen = mount.screen;

		this.term = new Terminal({
			cursorBlink: true,
			disableStdin: false,
			fontFamily: TERMINAL_FONT_FAMILY,
			fontSize: preferredFontSize(),
			lineHeight: 1.2,
			theme: getTheme().terminal,
			allowProposedApi: true,
			scrollback: SCROLLBACK_LINES,
		});

		const imageAddon = new ImageAddon({
			enableSizeReports: true,
			sixelSupport: false,
			iipSupport: true,
			showPlaceholder: true,
		});

		this.term.loadAddon(this.fitAddon);
		this.term.loadAddon(imageAddon);

		applyThemeToDocument();
		this.unsubscribeTheme = onThemeChange((theme) => {
			this.term.options.theme = theme.terminal;
		});

		this.term.options.linkHandler = {
			activate: (_event, uri) => this.openLink(uri),
			allowNonHttpProtocols: true,
		};

		this.onData = this.term.onData((data) => this.handleInput(data));
		this.detachTouchScroll = attachTouchScroll(this.term, this.screen);
		this.screen.addEventListener('mousedown', this.onScreenClick);
		this.screen.addEventListener('pointerdown', this.skipBoot);
		this.screen.addEventListener('pointerdown', this.onPointerDown);
		this.screen.addEventListener('click', this.onClick);
		this.screen.addEventListener('compositionupdate', this.onComposition);
		this.screen.addEventListener('compositionend', this.onCompositionEnd);
		window.addEventListener('resize', this.onResize);
		window.visualViewport?.addEventListener('resize', this.onResize);

		void this.start();
	}

	/** Attach xterm once the font is ready (so cells are measured with it), then boot. */
	private async start(): Promise<void> {
		await waitForTerminalFont(() => this.remeasureFont());
		if (this.disposed) {
			return;
		}

		this.term.open(this.screen);
		this.opened = true;
		this.syncLayout();
		this.lastCols = this.term.cols;

		await this.boot().finally(() => {
			this.busy = false;
			this.term.focus();
		});
	}

	/** The font arrived after the terminal started: measure the cells again and re-render. */
	private remeasureFont(): void {
		if (this.disposed) {
			return;
		}

		// xterm only measures again when the option changes, so switch away and back.
		this.term.options.fontFamily = 'monospace';
		this.term.options.fontFamily = TERMINAL_FONT_FAMILY;
		this.onResize();
	}

	dispose(): void {
		this.disposed = true;
		this.bootSkip?.abort();
		this.unsubscribeTheme();
		this.onData.dispose();
		this.detachTouchScroll();
		this.disposeImageDecorations();
		window.clearTimeout(this.resizeTimer);
		this.screen.removeEventListener('mousedown', this.onScreenClick);
		this.screen.removeEventListener('pointerdown', this.skipBoot);
		this.screen.removeEventListener('pointerdown', this.onPointerDown);
		this.screen.removeEventListener('click', this.onClick);
		this.screen.removeEventListener('compositionupdate', this.onComposition);
		this.screen.removeEventListener('compositionend', this.onCompositionEnd);
		window.removeEventListener('resize', this.onResize);
		window.visualViewport?.removeEventListener('resize', this.onResize);
		this.term.dispose();
	}

	private readonly onScreenClick = (): void => {
		this.term.focus();
	};

	private readonly skipBoot = (): void => {
		this.bootSkip?.abort();
	};

	/** Checked on press: finishing a composed word moves the suggestion before the click fires. */
	private readonly onPointerDown = ({ clientX, clientY }: PointerEvent): void => {
		const grid = this.screen.querySelector('.xterm-screen')?.getBoundingClientRect();
		if (!grid) {
			return;
		}

		const { cols, rows, buffer } = this.term;
		const { baseY, cursorY, viewportY } = buffer.active;
		const col = Math.floor(((clientX - grid.left) / grid.width) * cols);
		const row = Math.floor(((clientY - grid.top) / grid.height) * rows);
		const rowsBelowCursor = row - (baseY + cursorY - viewportY);
		this.pressedSuggestion = isOnSuggestion(this.term, this.lineInput, col, rowsBelowCursor);
	};

	private readonly onClick = (): void => {
		if (this.pressedSuggestion && !this.term.hasSelection()) {
			this.tapSuggestion();
		}
		this.pressedSuggestion = false;
	};

	/** Phone keyboards hold back a word until it is finished; suggest while it is being typed. */
	private readonly onComposition = ({ data }: CompositionEvent): void => {
		this.composing = data;
		hideSuggestion(this.term, this.lineInput);
		this.suggest();
	};

	private readonly onCompositionEnd = (): void => {
		this.composing = '';
	};

	private readonly onResize = (): void => {
		if (!this.opened) {
			return;
		}

		this.syncLayout();
		window.clearTimeout(this.resizeTimer);
		this.resizeTimer = window.setTimeout(() => {
			const cols = this.term.cols;
			const shouldReplay =
				this.lastPrintCommand !== null &&
				!this.busy &&
				!this.lineWaiter &&
				this.lastCols > 0 &&
				Math.abs(cols - this.lastCols) >= RESIZE_REPLAY_MIN_COLS;

			this.lastCols = cols;
			if (shouldReplay) {
				void this.replayLastCommand();
			}
		}, RESIZE_DEBOUNCE_MS);
	};

	/** Fit columns to the container and keep text wrapping aligned with the live width. */
	private syncLayout(): void {
		const fontSize = preferredFontSize();
		if (this.term.options.fontSize !== fontSize) {
			this.term.options.fontSize = fontSize;
		}

		this.fitAddon.fit();
		setWrapWidth(this.term.cols - 1);
		setTerminalSize(this.term.cols, this.term.rows);
	}

	/** Mark the session busy while `task` runs, then hand focus back to the prompt. */
	private async whileBusy(task: () => Promise<void>): Promise<void> {
		this.busy = true;
		try {
			await task();
		} finally {
			this.busy = false;
			this.term.focus();
		}
	}

	private write(data: string): Promise<void> {
		return new Promise((resolve) => this.term.write(data, resolve));
	}

	private writeln(data = ''): Promise<void> {
		return new Promise((resolve) => this.term.writeln(data, resolve));
	}

	private disposeImageDecorations(): void {
		for (const decoration of this.imageDecorations) {
			decoration.dispose();
		}
		this.imageDecorations.length = 0;
	}

	/** Re-render the last page after a resize, without repeating its side effects. */
	private async replayLastCommand(): Promise<void> {
		const command = this.lastPrintCommand;
		if (!command || this.busy) {
			return;
		}

		await this.whileBusy(async () => {
			await this.applyCommandResult(await runCommand(command), { replay: true });
		});
	}

	private viewportSize(): TerminalViewport {
		return {
			width: this.term.element?.clientWidth || this.term.cols * 8,
			height: this.term.element?.clientHeight || this.term.rows * 16,
			rows: this.term.rows,
		};
	}

	/** Mobile: overlay a DOM <img> on blank rows. Desktop: inline image via the IIP protocol. */
	private async writeImage(src: string): Promise<void> {
		try {
			const viewport = this.viewportSize();
			const png = isMobileLayout() ? null : await imageUrlToPngBase64(src);
			const display = imageDisplaySize(png ?? (await imageNaturalSize(src)), viewport);

			await this.writeln();

			if (!png) {
				await this.writeDomImage(src, display.rows);
				return;
			}

			await this.write(buildInlineImageSequence(png.base64, png.size, display.widthPercent));
			await this.writeln();
		} catch {
			await this.writeln(muted(`[image unavailable] ${src}`));
		}
	}

	private async writeDomImage(src: string, rows: number): Promise<void> {
		const fallback = muted(`[image] ${src}`);
		const marker = this.term.registerMarker(0);
		if (!marker) {
			await this.writeln(fallback);
			return;
		}

		const decoration = this.term.registerDecoration({
			marker,
			width: Math.max(DOM_IMAGE_MIN_COLS, Math.floor(this.term.cols * DOM_IMAGE_WIDTH_FRACTION)),
			height: rows,
			layer: 'top',
		});

		if (!decoration) {
			marker.dispose();
			await this.writeln(fallback);
			return;
		}

		this.imageDecorations.push(decoration);
		decoration.onRender((element) => mountInlineImage(element, src));

		for (let i = 0; i < rows; i += 1) {
			await this.writeln();
		}
	}

	/**
	 * Stream lines into the terminal. When `pinTop` is set, keep the viewport locked
	 * at the top while content grows below (avoids chase-to-bottom then jump-up).
	 */
	private async writeLines(lines: string[], { pinTop = false } = {}): Promise<void> {
		const keepTop = () => this.term.scrollToTop();
		const scrollListener = pinTop ? this.term.onScroll(keepTop) : undefined;

		if (pinTop) {
			keepTop();
		}

		try {
			for (const line of lines) {
				if (isImageLine(line)) {
					await this.writeImage(imageSrcFromLine(line));
				} else {
					await this.writeln(line);
				}

				if (pinTop) {
					keepTop();
				}
			}
		} finally {
			scrollListener?.dispose();
		}
	}

	private applyScroll(scrollTo: ScrollTarget): void {
		if (scrollTo === 'top') {
			this.term.scrollToTop();
		} else {
			this.term.scrollToBottom();
		}
	}

	private contentOverflowsViewport(): boolean {
		return this.term.buffer.active.baseY > 0;
	}

	/** Write a prompt and remember its width, so line editing can place the cursor. */
	private writePrompt(prompt: string): void {
		this.lineInput.promptWidth = visibleLength(prompt);
		this.term.write(prompt);
	}

	/** Prompt stays at the bottom of the buffer; tall pages open scrolled to the top. */
	private finishPage(scrollTo: ScrollTarget = 'top'): void {
		this.writePrompt(this.promptText());

		// Tall content → start at top so you can read; short content → stay at bottom with the prompt.
		const showTop = scrollTo === 'top' && this.contentOverflowsViewport();
		this.applyScroll(showTop ? 'top' : 'bottom');
	}

	private promptText(): string {
		return isScriptsReplActive() ? getScriptsPrompt() : getPrompt();
	}

	private async clearPage(): Promise<void> {
		this.syncLayout();
		this.disposeImageDecorations();
		// Erase via the write queue (after any pending Enter newline). Using term.clear()
		// is racy and also keeps the active prompt/command line by design.
		await this.write(CLEAR_SCREEN);
		this.applyScroll('top');
	}

	private openLink(uri: string): void {
		const isSitePath = uri.startsWith('/') && !uri.startsWith('//');
		if (!isSitePath) {
			openInNewTab(uri);
			return;
		}

		const { pathname, search } = new URL(uri, window.location.origin);
		const command = pathToCommand(pathname, search);
		if (!command) {
			window.history.replaceState(null, '', uri);
			return;
		}

		void this.runFromLink(command);
	}

	/** Run a clicked command as if it was typed at the prompt. */
	private async runFromLink(command: string): Promise<void> {
		if (this.busy) {
			return;
		}

		exitScriptsRepl();
		this.lineBrowser.reset();
		replaceLine(this.term, this.lineInput, command);
		this.term.write('\r\n');
		resetLineInput(this.lineInput);
		await this.runCommand(command);
	}

	/** Downloads and new tabs happen once, not again when a resize re-renders the page. */
	private runSideEffects(result: CommandResult): void {
		if (result.download) {
			triggerDownload(result.download.url, result.download.filename);
		}

		if (result.openUrl) {
			openInNewTab(result.openUrl);
		}
	}

	private async applyCommandResult(result: CommandResult, { replay = false } = {}): Promise<void> {
		if (!replay) {
			this.runSideEffects(result);
		}

		switch (result.action) {
			case 'append':
				await this.writeLines(result.lines ?? []);
				this.finishPage(result.scrollTo ?? 'bottom');
				return;
			case 'print':
				await this.printPage(withHelpTip(result), result.scrollTo ?? 'top');
				return;
			case 'clear':
				await this.clearPage();
				this.finishPage('bottom');
				return;
			case 'reboot':
				await this.reboot();
				return;
			case 'none':
				this.finishPage('bottom');
		}
	}

	/** Replace the screen with `lines`. */
	private async printPage(lines: string[], scrollTo: ScrollTarget): Promise<void> {
		if (lines.length === 0) {
			this.finishPage('bottom');
			return;
		}

		await this.clearPage();
		resetLineInput(this.lineInput);
		const hasImages = lines.some(isImageLine);
		await this.writeLines(lines, { pinTop: scrollTo === 'top' && !hasImages });
		this.finishPage(scrollTo);
	}

	private waitForLine(): Promise<string> {
		return new Promise((resolve) => {
			this.lineWaiter = resolve;
		});
	}

	/** Hand `line` to a pending `waitForLine()` call. Returns false when nothing was waiting. */
	private resolveLineWaiter(line: string): boolean {
		const resolve = this.lineWaiter;
		if (!resolve) {
			return false;
		}

		this.lineWaiter = null;
		resolve(line);
		return true;
	}

	private async promptCookiesIfNeeded(): Promise<void> {
		if (getCookieChoice()) {
			enableAnalyticsIfAllowed();
			return;
		}

		await this.writeLines(cookiePromptLines());
		this.writePrompt(`${color.yellow('y/n')} ${color.brightBlue('>')} `);

		const choice = parseCookieAnswer(await this.waitForLine());
		applyCookieChoice(choice);

		await this.writeln(
			choice === 'accept'
				? color.brightGreen('Cookies accepted. Analytics enabled.')
				: color.yellow('Cookies declined. Analytics stay off.'),
		);
		await this.writeln();
		await this.clearPage();
	}

	private async showWelcome(): Promise<void> {
		await this.writeLines(getWelcomeText());
		this.finishPage('bottom');
		document.title = `${os.osName} — Portfolio`;
	}

	/** VonkBIOS boot screen; a key press or tap skips it. */
	private async playBootScreen(): Promise<void> {
		const skip = new AbortController();
		this.bootSkip = skip;

		try {
			await playBoot(
				{ write: (data) => this.write(data), writeln: (line) => this.writeln(line) },
				skip.signal,
			);
		} finally {
			this.bootSkip = null;
			markBooted();
		}

		await this.clearPage();
	}

	private async boot(): Promise<void> {
		this.term.focus();
		if (shouldPlayBoot()) {
			await this.playBootScreen();
		}

		await this.promptCookiesIfNeeded();

		const initialCommand = pathToCommand(window.location.pathname, window.location.search);

		if (!initialCommand) {
			await this.showWelcome();
			return;
		}

		await this.writeLines([
			heading(`Welcome to ${os.osName}`),
			muted(`Opening shared link → running: ${initialCommand}`),
			'',
		]);
		this.term.write(this.promptText());
		this.term.writeln(initialCommand);

		const result = await runCommand(initialCommand);
		this.rememberPage(initialCommand, result);
		await this.applyCommandResult(result);
		document.title = `${os.osName} — ${initialCommand}`;
	}

	/** `reboot`: start over in the home directory, with the boot screen and a clean screen. */
	private async reboot(): Promise<void> {
		setCwd([]);
		await this.clearPage();
		if (canReplayBoot()) {
			await this.playBootScreen();
		}
		await this.showWelcome();
	}

	/**
	 * Point the address bar at the page a command shows, and remember it so a resize can
	 * re-render it. Pages are tracked by their canonical command (`cat` → `blog get …`).
	 */
	private rememberPage(command: string, result: CommandResult): void {
		const page = result.canonical ?? command.trim();
		if (!page) {
			return;
		}

		syncUrlForCommand(page);

		if (result.action === 'print') {
			this.lastPrintCommand = page;
		} else if (result.action === 'clear' || result.action === 'reboot') {
			this.lastPrintCommand = null;
		}
	}

	private async runCommand(command: string): Promise<void> {
		if (this.busy) {
			return;
		}

		if (isScriptsReplActive()) {
			await this.whileBusy(async () => {
				await this.applyCommandResult(evalScriptsLine(command));
				if (!isScriptsReplActive()) {
					syncUrlForCommand(SCRIPTS_EXIT_COMMAND);
				}
			});
			return;
		}

		await this.whileBusy(async () => {
			const result = await runCommand(command);
			this.rememberPage(command, result);
			await this.applyCommandResult(result);
		});
	}

	private handleInput(data: string): void {
		// A key that skips the boot screen is not typed into the prompt.
		if (this.bootSkip) {
			this.bootSkip.abort();
			return;
		}

		if (this.busy && !this.lineWaiter) {
			return;
		}

		const lineBefore = this.lineInput.buffer;
		const key = handleLineInputKey(this.term, data, this.lineInput);
		if (key !== 'complete') {
			this.tabPending = false;
		}

		this.handleKey(key);

		// Editing a line that was browsed to starts over from the edited line.
		const isBrowseKey = key === 'history-previous' || key === 'history-next';
		if (!isBrowseKey && this.lineInput.buffer !== lineBefore) {
			this.lineBrowser.reset();
		}
		this.suggest();
	}

	private handleKey(key: LineInputKey): void {
		switch (key) {
			case 'submit':
				this.submitLine();
				return;
			case 'cancel':
				this.cancelLine();
				return;
			case 'history-previous':
			case 'history-next':
				this.browseHistory(key);
				return;
			case 'complete':
				this.complete();
				return;
			case 'clear-screen':
				void this.clearScreenKeepingInput();
		}
	}

	/** Enter: answer a pending prompt, or run the line as a command. */
	private submitLine(): void {
		const line = this.lineInput.buffer;
		this.lineBrowser.reset();
		resetLineInput(this.lineInput);

		if (this.resolveLineWaiter(line)) {
			return;
		}

		this.activeHistory().add(line);
		void this.runCommand(line);
	}

	/** Ctrl+C: dismiss a pending prompt, leave the REPL, or start a fresh prompt line. */
	private cancelLine(): void {
		this.lineBrowser.reset();

		if (this.resolveLineWaiter('')) {
			return;
		}

		if (isScriptsReplActive()) {
			exitScriptsRepl();
			void this.runCommand(SCRIPTS_EXIT_COMMAND);
			return;
		}

		this.finishPage('bottom');
	}

	/** The REPL keeps its own history, so JavaScript lines do not mix with commands. */
	private activeHistory(): CommandHistory {
		return isScriptsReplActive() ? replHistory : shellHistory;
	}

	/** Lines that could finish `input`, most likely first. */
	private suggestions(input: string): string[] {
		const history = this.activeHistory().list();
		return isScriptsReplActive()
			? suggestFromHistory(input, history)
			: suggestCommands(input, history);
	}

	/** Show the most likely line greyed out behind the input. */
	private suggest(): void {
		if (this.busy || this.lineWaiter) {
			return;
		}

		// xterm shows the text being composed on top of the first part of the suggestion.
		const typed = this.lineInput.buffer + this.composing;
		const [suggestion] = this.suggestions(typed);
		if (suggestion) {
			showSuggestion(this.term, this.lineInput, suggestion);
		}
	}

	/** Accept the suggestion by touch, as phone keyboards have no arrow keys. */
	private tapSuggestion(): void {
		const accept = () => {
			if (this.lineInput.suggestion) {
				this.handleInput(ARROW_RIGHT);
			}
			// Start afresh, or the keyboard goes on composing the word that was just replaced.
			if (this.term.textarea) {
				this.term.textarea.value = '';
			}
		};

		if (!this.composing) {
			accept();
			return;
		}

		// Losing focus finishes the word; xterm then sends it in a timeout queued before ours.
		this.term.blur();
		this.term.focus();
		window.setTimeout(accept);
	}

	/** What ↑ walks through: suggestions for the typed text, or else the whole history. */
	private browsableLines(): BrowsableLines {
		const suggestions = this.suggestions(this.lineInput.buffer);
		return suggestions.length > 0
			? { lines: suggestions, wrap: true }
			: { lines: [...this.activeHistory().list()].reverse(), wrap: false };
	}

	/** ↑ / ↓: cycle through the suggestions, or through the history at an empty prompt. */
	private browseHistory(key: 'history-previous' | 'history-next'): void {
		if (this.lineWaiter) {
			return;
		}

		const line =
			key === 'history-previous'
				? this.lineBrowser.previous(this.lineInput.buffer, () => this.browsableLines())
				: this.lineBrowser.next();

		if (line !== null) {
			replaceLine(this.term, this.lineInput, line);
		}
	}

	/** Tab: complete the word before the cursor; a second Tab lists the options. */
	private complete(): void {
		if (this.lineWaiter || isScriptsReplActive()) {
			return;
		}

		const { buffer, cursor } = this.lineInput;
		const { start, candidates } = completeLine(buffer.slice(0, cursor));
		const replacement = completionReplacement(buffer.slice(start, cursor), candidates);

		if (replacement !== null) {
			const line = buffer.slice(0, start) + replacement + buffer.slice(cursor);
			replaceLine(this.term, this.lineInput, line, start + replacement.length);
			// Like bash: after extending to the shared prefix, the next Tab lists the options.
			this.tabPending = candidates.length > 1;
			return;
		}

		if (candidates.length < 2) {
			this.tabPending = false;
			return;
		}

		if (this.tabPending) {
			this.showCandidates(candidates);
		}
		this.tabPending = true;
	}

	/** List completion candidates below the input, then redraw the prompt and the input. */
	private showCandidates(candidates: string[]): void {
		const { buffer, cursor } = this.lineInput;
		const cells = candidates.map((candidate) => {
			const text = candidateLabel(candidate);
			return { text, style: text.endsWith('/') ? directoryStyle : color.white };
		});

		moveCursorTo(this.term, this.lineInput, buffer.length);
		this.term.write(`\r\n${formatColumns(cells, this.term.cols - 1).join('\r\n')}\r\n`);
		this.writePrompt(this.promptText());
		restoreLine(this.term, this.lineInput, buffer, cursor);
		this.term.scrollToBottom();
	}

	/** Ctrl+L: clear the screen but keep what is being typed. */
	private async clearScreenKeepingInput(): Promise<void> {
		if (this.lineWaiter) {
			return;
		}

		const { buffer, cursor } = this.lineInput;
		this.lastPrintCommand = null;

		await this.whileBusy(async () => {
			await this.clearPage();
			this.writePrompt(this.promptText());
			restoreLine(this.term, this.lineInput, buffer, cursor);
		});
		this.suggest();
	}
}
