/** A function that wraps text in ANSI styling. */
export type Style = (text: string) => string;

const CSI = '\x1b[';

/** Select Graphic Rendition: apply `code`, then reset all styling. */
function sgr(code: number): Style {
	return (text) => `${CSI}${code}m${text}${CSI}0m`;
}

export const color = {
	bold: sgr(1),
	dim: sgr(2),
	red: sgr(31),
	green: sgr(32),
	yellow: sgr(33),
	blue: sgr(34),
	magenta: sgr(35),
	cyan: sgr(36),
	white: sgr(37),
	gray: sgr(90),
	brightRed: sgr(91),
	brightGreen: sgr(92),
	brightYellow: sgr(93),
	brightBlue: sgr(94),
	brightMagenta: sgr(95),
	brightCyan: sgr(96),
	brightWhite: sgr(97),
} as const;

/** The 16 terminal colours as two rows of blocks (normal, then bright), like neofetch shows. */
export function colorSwatches(): string[] {
	const block = (code: number) => `${CSI}${code}m   ${CSI}0m`;
	const row = (first: number) => Array.from({ length: 8 }, (_, i) => block(first + i)).join('');
	return [row(40), row(100)];
}

export function heading(text: string): string {
	return color.bold(color.brightGreen(text));
}

/** Bold bright white, for entry titles in lists and detail pages. */
export function strong(text: string): string {
	return color.bold(color.brightWhite(text));
}

export function label(text: string): string {
	return color.cyan(text);
}

export function muted(text: string): string {
	return color.gray(text);
}

export function accent(text: string): string {
	return color.brightCyan(text);
}

export function error(text: string): string {
	return color.brightRed(text);
}

export function success(text: string): string {
	return color.brightGreen(text);
}

/** Wrap already-styled text in an OSC 8 hyperlink (clickable in xterm when linkHandler is set). */
export function hyperlink(uri: string, styledText: string): string {
	return `\x1b]8;;${uri}\x07${styledText}\x1b]8;;\x07`;
}

/** Blue OSC 8 hyperlink. */
export function link(uri: string, labelText: string): string {
	return hyperlink(uri, color.blue(labelText));
}

/** Escape sequences that take no space on screen: SGR styling and OSC 8 hyperlinks. */
// biome-ignore lint/suspicious/noControlCharactersInRegex: matching terminal escape codes is the point.
const INVISIBLE_SEQUENCES = /\x1b\[[0-9;]*m|\x1b\]8;;[^\x07]*\x07/g;

/** Number of columns `text` takes on screen, ignoring styling and hyperlinks. */
export function visibleLength(text: string): number {
	return text.replace(INVISIBLE_SEQUENCES, '').length;
}

/** Below this many columns, layouts switch to their stacked/compact variants. */
export const NARROW_WRAP_WIDTH = 56;

/** Never wrap narrower than this, however small the terminal is. */
const MIN_WRAP_WIDTH = 16;

/** Terminal content width in columns; kept in sync from the live xterm size. */
let wrapWidth = 78;

export function setWrapWidth(cols: number): void {
	// Never wrap wider than the live terminal; a high floor here made blog
	// lines overflow and vanish on narrow phone columns.
	wrapWidth = Math.max(MIN_WRAP_WIDTH, Math.floor(cols));
}

export function getWrapWidth(): number {
	return wrapWidth;
}

export function isNarrowTerminal(): boolean {
	return wrapWidth < NARROW_WRAP_WIDTH;
}

/** Collapse runs of whitespace (including newlines) into single spaces. */
export function collapseWhitespace(text: string): string {
	return text.replace(/\s+/g, ' ').trim();
}

/** The first sentence of `text` (up to the first `.`, `!` or `?` followed by a space or the end). */
export function firstSentence(text: string): string {
	const normalized = collapseWhitespace(text);
	return /^.*?[.!?](?=\s|$)/.exec(normalized)?.[0] ?? normalized;
}

/** Split a word that is longer than a line into line-sized pieces. */
function breakWord(word: string, maxWidth: number): string[] {
	const parts: string[] = [];
	for (let i = 0; i < word.length; i += maxWidth) {
		parts.push(word.slice(i, i + maxWidth));
	}
	return parts;
}

/** Word-wrap plain text to the current terminal width (or an explicit width). */
export function wrapText(text: string, width = wrapWidth): string[] {
	const maxWidth = Math.max(MIN_WRAP_WIDTH, width);
	const normalized = collapseWhitespace(text);

	if (!normalized) {
		return [''];
	}

	const lines: string[] = [];
	let current = '';

	for (const word of normalized.split(' ')) {
		for (const piece of breakWord(word, maxWidth)) {
			const next = current ? `${current} ${piece}` : piece;

			if (next.length > maxWidth && current) {
				lines.push(current);
				current = piece;
			} else {
				current = next;
			}
		}
	}

	if (current) {
		lines.push(current);
	}

	return lines;
}

/** Word-wrap text and apply `style` to every resulting line. */
export function wrapStyled(text: string, style: Style, width = wrapWidth): string[] {
	return wrapText(text, width).map((line) => style(line));
}

export interface Cell {
	text: string;
	style: Style;
}

/**
 * Lay out cells in columns that fit `width`, filled top to bottom like `ls`.
 * Widths are measured on the plain text, so styles may add escape codes freely.
 */
export function formatColumns(cells: Cell[], width = wrapWidth, gap = 2): string[] {
	if (cells.length === 0) {
		return [];
	}

	const columnWidth = Math.max(...cells.map((cell) => cell.text.length)) + gap;
	const columns = Math.max(1, Math.floor((width + gap) / columnWidth));
	const rows = Math.ceil(cells.length / columns);

	return Array.from({ length: rows }, (_, row) => {
		const rowCells = cells.filter((_, index) => index % rows === row);
		return rowCells
			.map((cell, index) => {
				const isLast = index === rowCells.length - 1;
				const padding = isLast ? '' : ' '.repeat(columnWidth - cell.text.length);
				return `${cell.style(cell.text)}${padding}`;
			})
			.join('');
	});
}

/** Word-wrap text into a block indented by `indent` spaces, styling every line. */
export function wrapIndented(text: string, style: Style, indent = 2): string[] {
	const padding = ' '.repeat(indent);
	return wrapText(text, wrapWidth - indent).map((line) => `${padding}${style(line)}`);
}
