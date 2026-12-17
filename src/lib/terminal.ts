import { FitAddon } from '@xterm/addon-fit';
import { ImageAddon } from '@xterm/addon-image';
import { type IDecoration, type IDisposable, Terminal } from '@xterm/xterm';
import '@xterm/xterm/css/xterm.css';

import { getPrompt, getScriptsPrompt, getWelcomeText, os } from '@/data/os';
import { color, heading, muted, setWrapWidth } from '@/lib/ansi';
import { type CommandResult, runCommand, type ScrollTarget } from '@/lib/commands';
import { evalScriptsLine, exitScriptsRepl, isScriptsReplActive } from '@/lib/commands/scripts';
import {
	applyCookieChoice,
	cookiePromptLines,
	enableAnalyticsIfAllowed,
	getCookieChoice,
	parseCookieAnswer,
} from '@/lib/consent';
import {
	createLineInput,
	handleLineInputKey,
	type LineInputState,
	resetLineInput,
} from '@/lib/line-input';
import { commandToPath, pathToCommand } from '@/lib/routes';
import {
	buildInlineImageSequence,
	imageDisplaySize,
	imageNaturalSize,
	imageSrcFromLine,
	imageUrlToPngBase64,
	isImageLine,
	isMobileLayout,
	type TerminalViewport,
} from '@/lib/terminal-image';
import { attachTouchScroll } from '@/lib/touch-scroll';
import { isMobileViewport } from '@/lib/viewport';

const DESKTOP_FONT_SIZE = 15;
const MOBILE_FONT_SIZE = 12;
const FONT_FAMILY = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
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

const terminalTheme = {
	background: '#0b0f14',
	foreground: '#d6e3f0',
	cursor: '#7ee787',
	cursorAccent: '#0b0f14',
	selectionBackground: '#264f7844',
	black: '#0b0f14',
	red: '#ff7b72',
	green: '#7ee787',
	yellow: '#e3b341',
	blue: '#79c0ff',
	magenta: '#d2a8ff',
	cyan: '#56d4dd',
	white: '#d6e3f0',
	brightBlack: '#8b949e',
	brightRed: '#ffa198',
	brightGreen: '#56d364',
	brightYellow: '#e3b341',
	brightBlue: '#79c0ff',
	brightMagenta: '#d2a8ff',
	brightCyan: '#56d4dd',
	brightWhite: '#ffffff',
};

export interface TerminalMount {
	screen: HTMLElement;
}

/** Mirror the command in the address bar so the current page can be shared. */
function syncUrlForCommand(command: string): void {
	const path = commandToPath(command);
	const current = `${window.location.pathname}${window.location.search}`;

	if (path && path !== current) {
		window.history.replaceState(null, '', path);
	}
}

function preferredFontSize(): number {
	return isMobileViewport() ? MOBILE_FONT_SIZE : DESKTOP_FONT_SIZE;
}

function triggerDownload(url: string, filename: string): void {
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	anchor.rel = 'noopener';
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
}

function openInNewTab(url: string): void {
	window.open(url, '_blank', 'noopener,noreferrer');
}

/** Interactive xterm session with an inline prompt. */
export class TerminalSession {
	private readonly term: Terminal;
	private readonly fitAddon = new FitAddon();
	private readonly screen: HTMLElement;
	private readonly lineInput: LineInputState = createLineInput();
	private readonly onData: IDisposable;
	private readonly detachTouchScroll: () => void;
	private readonly imageDecorations: IDecoration[] = [];
	/** True while a command runs; input is ignored unless a line is awaited. */
	private busy = true;
	/** Set while waiting for a line of input (e.g. the cookie prompt). */
	private lineWaiter: ((line: string) => void) | null = null;
	/** Last page-producing command, re-rendered when the terminal width changes. */
	private lastPrintCommand: string | null = null;
	private lastCols = 0;
	private resizeTimer = 0;

	constructor(mount: TerminalMount) {
		this.screen = mount.screen;

		this.term = new Terminal({
			cursorBlink: true,
			disableStdin: false,
			fontFamily: FONT_FAMILY,
			fontSize: preferredFontSize(),
			lineHeight: 1.2,
			theme: terminalTheme,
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
		this.term.open(this.screen);
		this.syncLayout();
		this.lastCols = this.term.cols;

		this.term.options.linkHandler = {
			activate: (_event, uri) => this.openLink(uri),
			allowNonHttpProtocols: true,
		};

		this.onData = this.term.onData((data) => this.handleInput(data));
		this.detachTouchScroll = attachTouchScroll(this.term, this.screen);
		this.screen.addEventListener('mousedown', this.onScreenClick);
		window.addEventListener('resize', this.onResize);
		window.visualViewport?.addEventListener('resize', this.onResize);

		void this.boot().finally(() => {
			this.busy = false;
			this.term.focus();
		});
	}

	dispose(): void {
		this.onData.dispose();
		this.detachTouchScroll();
		this.disposeImageDecorations();
		window.clearTimeout(this.resizeTimer);
		this.screen.removeEventListener('mousedown', this.onScreenClick);
		window.removeEventListener('resize', this.onResize);
		window.visualViewport?.removeEventListener('resize', this.onResize);
		this.term.dispose();
	}

	private readonly onScreenClick = (): void => {
		this.term.focus();
	};

	private readonly onResize = (): void => {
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

	private async replayLastCommand(): Promise<void> {
		const command = this.lastPrintCommand;
		if (!command || this.busy) {
			return;
		}

		await this.whileBusy(async () => {
			await this.applyCommandResult(await runCommand(command));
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

	/** Prompt stays at the bottom of the buffer; tall pages open scrolled to the top. */
	private finishPage(scrollTo: ScrollTarget = 'top'): void {
		this.term.write(this.promptText());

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

		const command = pathToCommand(uri);
		if (!command) {
			window.history.replaceState(null, '', uri);
			return;
		}

		exitScriptsRepl();
		syncUrlForCommand(command);
		void this.runCommand(command);
	}

	private async applyCommandResult(result: CommandResult): Promise<void> {
		if (result.download) {
			triggerDownload(result.download.url, result.download.filename);
		}

		if (result.action === 'append') {
			await this.writeLines(result.lines ?? []);
			this.finishPage(result.scrollTo ?? 'bottom');
			return;
		}

		if (result.action === 'print' && result.lines && result.lines.length > 0) {
			await this.clearPage();
			resetLineInput(this.lineInput);
			const scrollTo = result.scrollTo ?? 'top';
			const hasImages = result.lines.some(isImageLine);
			await this.writeLines(result.lines, { pinTop: scrollTo === 'top' && !hasImages });
			this.finishPage(scrollTo);
			return;
		}

		this.finishPage('bottom');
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
		this.term.write(`${color.yellow('y/n')} ${color.brightBlue('>')} `);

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

	private async boot(): Promise<void> {
		this.term.focus();
		await this.promptCookiesIfNeeded();

		const initialCommand = pathToCommand(window.location.pathname, window.location.search);

		if (!initialCommand) {
			await this.writeLines(getWelcomeText());
			this.finishPage('bottom');
			document.title = `${os.osName} — Portfolio`;
			return;
		}

		await this.writeLines([
			heading(`Welcome to ${os.osName}`),
			muted(`Opening shared link → running: ${initialCommand}`),
			'',
		]);
		this.term.write(this.promptText());
		this.term.writeln(initialCommand);

		await this.applyCommandResult(await runCommand(initialCommand));
		this.lastPrintCommand = initialCommand;
		document.title = `${os.osName} — ${initialCommand}`;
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

		const trimmed = command.trim();
		if (trimmed) {
			syncUrlForCommand(trimmed);
			this.lastPrintCommand = trimmed;
		}

		await this.whileBusy(async () => {
			await this.applyCommandResult(await runCommand(command));
		});
	}

	private handleInput(data: string): void {
		if (this.busy && !this.lineWaiter) {
			return;
		}

		const key = handleLineInputKey(this.term, data, this.lineInput);

		if (key === 'submit') {
			this.submitLine();
		} else if (key === 'cancel') {
			this.cancelLine();
		}
	}

	/** Enter: answer a pending prompt, or run the line as a command. */
	private submitLine(): void {
		const line = this.lineInput.buffer;
		resetLineInput(this.lineInput);

		if (!this.resolveLineWaiter(line)) {
			void this.runCommand(line);
		}
	}

	/** Ctrl+C: dismiss a pending prompt, leave the REPL, or start a fresh prompt line. */
	private cancelLine(): void {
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
}

/** Fill an xterm decoration element with a clickable image (once per element). */
function mountInlineImage(element: HTMLElement, src: string): void {
	if (element.dataset.blogImage === '1') {
		return;
	}

	element.dataset.blogImage = '1';
	element.classList.add('terminal-inline-image');

	const img = document.createElement('img');
	img.src = src;
	img.alt = '';
	img.draggable = false;
	img.addEventListener('click', (event) => {
		event.preventDefault();
		event.stopPropagation();
		openInNewTab(src);
	});
	element.appendChild(img);
}
