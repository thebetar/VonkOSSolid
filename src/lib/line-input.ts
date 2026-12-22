import type { Terminal } from '@xterm/xterm';
import { muted } from '@/lib/ansi';

export interface LineInputState {
	buffer: string;
	cursor: number;
	/** Columns taken by the prompt in front of the input, to place the cursor on wrapped lines. */
	promptWidth: number;
	/** Whole line suggested behind the input (greyed out), or empty when none is shown. */
	suggestion: string;
}

/** What a key means to the caller; plain editing keys are handled here and report `handled`. */
export type LineInputKey =
	| 'submit'
	| 'cancel'
	| 'history-previous'
	| 'history-next'
	| 'complete'
	| 'clear-screen'
	| 'handled'
	| 'ignored';

type EditAction = (term: Terminal, state: LineInputState) => void;

const ENTER = '\r';
const CTRL_C = '\x03';
const FIRST_PRINTABLE = 32;
const ESC = 0x1b;
const DEL = '\u007f';
const CSI = '\x1b[';
/** Erase from the cursor to the end of the screen (clears wrapped leftovers below). */
const ERASE_BELOW = `${CSI}J`;

/** Keys the caller handles, keyed by the data xterm sends. */
const CALLER_KEYS = new Map<string, LineInputKey>([
	['\x1b[A', 'history-previous'], // Arrow up
	['\x1bOA', 'history-previous'],
	['\x1b[B', 'history-next'], // Arrow down
	['\x1bOB', 'history-next'],
	['\t', 'complete'],
	['\x0c', 'clear-screen'], // Ctrl+L
]);

/** Accepts a shown suggestion; a tap on the suggestion is passed on as this key. */
export const ARROW_RIGHT = '\x1b[C';
/** A tap this many columns beside the suggestion still counts, as fingers are not precise. */
const TAP_SLACK_COLS = 3;

/** Keys that take over the suggestion while one is shown (else they just move the cursor). */
const ACCEPT_SUGGESTION_KEYS = new Set([
	ARROW_RIGHT,
	'\x1bOC',
	'\x1b[F', // End
	'\x1bOF',
	'\x1b[4~',
	'\x1b[8~',
	'\x05', // Ctrl+E
]);

/** Line-editing keys, keyed by the data xterm sends (covers common terminal variants). */
const EDIT_KEYS = new Map<string, EditAction>([
	['\u007f', deleteBeforeCursor], // Backspace
	['\b', deleteBeforeCursor],
	['\x1b[D', moveCursorLeft], // Arrow left
	['\x1bOD', moveCursorLeft],
	[ARROW_RIGHT, moveCursorRight],
	['\x1bOC', moveCursorRight],
	['\x1b[H', moveCursorHome], // Home
	['\x1bOH', moveCursorHome],
	['\x1b[1~', moveCursorHome],
	['\x1b[7~', moveCursorHome],
	['\x1b[F', moveCursorEnd], // End
	['\x1bOF', moveCursorEnd],
	['\x1b[4~', moveCursorEnd],
	['\x1b[8~', moveCursorEnd],
	['\x1b[3~', deleteAtCursor], // Delete
]);

export function createLineInput(): LineInputState {
	return { buffer: '', cursor: 0, promptWidth: 0, suggestion: '' };
}

export function resetLineInput(state: LineInputState): void {
	state.buffer = '';
	state.cursor = 0;
	state.suggestion = '';
}

/**
 * Apply one key sequence from xterm to the line being edited, echoing the change.
 * Returns what the caller should do: `submit` on Enter, `cancel` on Ctrl+C, history, completion
 * and clear-screen keys, `ignored` for other control keys and `handled` otherwise. A suggestion
 * that is shown is erased first; the caller shows a new one for the changed line.
 */
export function handleLineInputKey(
	term: Terminal,
	data: string,
	state: LineInputState,
): LineInputKey {
	const { suggestion } = state;
	hideSuggestion(term, state);

	if (suggestion && ACCEPT_SUGGESTION_KEYS.has(data)) {
		replaceLine(term, state, suggestion);
		return 'handled';
	}

	if (data === ENTER) {
		moveCursorTo(term, state, state.buffer.length);
		term.write('\r\n');
		return 'submit';
	}

	if (data === CTRL_C) {
		moveCursorTo(term, state, state.buffer.length);
		term.write('^C\r\n');
		resetLineInput(state);
		return 'cancel';
	}

	const callerKey = CALLER_KEYS.get(data);
	if (callerKey) {
		return callerKey;
	}

	const editAction = EDIT_KEYS.get(data);
	if (editAction) {
		editAction(term, state);
		return 'handled';
	}

	const code = data.charCodeAt(0);
	if (code === ESC || (data.length === 1 && code < FIRST_PRINTABLE)) {
		return 'ignored';
	}

	const text = toSingleLine(data);
	if (text) {
		const { buffer, cursor } = state;
		rewriteFrom(term, state, cursor, buffer.slice(0, cursor) + text + buffer.slice(cursor));
		moveCursorTo(term, state, cursor + text.length);
	}
	return 'handled';
}

/**
 * Make typed or pasted text fit on the input line: line breaks and tabs become spaces
 * (a trailing line break is dropped, so a paste never runs a command), and other control
 * characters are removed.
 */
function toSingleLine(data: string): string {
	const singleLine = data.replace(/[\r\n]+$/, '').replace(/\r\n|[\r\n\t]/g, ' ');
	return Array.from(singleLine)
		.filter((ch) => ch.charCodeAt(0) >= FIRST_PRINTABLE && ch !== DEL)
		.join('');
}

/** Replace the whole input with `text` (history, completion), cursor at `cursor` (default: end). */
export function replaceLine(
	term: Terminal,
	state: LineInputState,
	text: string,
	cursor = text.length,
): void {
	rewriteFrom(term, state, 0, text);
	moveCursorTo(term, state, cursor);
}

/** Write `buffer` as the input after a freshly written prompt, with the cursor at `cursor`. */
export function restoreLine(
	term: Terminal,
	state: LineInputState,
	buffer: string,
	cursor = buffer.length,
): void {
	resetLineInput(state);
	replaceLine(term, state, buffer, cursor);
}

/**
 * Show the rest of `suggestion` greyed out behind the input, leaving the cursor where it is.
 * Only possible with the cursor at the end of the input.
 */
export function showSuggestion(term: Terminal, state: LineInputState, suggestion: string): void {
	const { buffer, cursor } = state;
	if (cursor !== buffer.length || suggestion.length <= buffer.length) {
		return;
	}

	const edge = settleAtEdge(term, state, suggestion.length);
	term.write(`${muted(suggestion.slice(cursor))}${edge}`);
	state.cursor = suggestion.length;
	moveCursorTo(term, state, cursor);
	state.suggestion = suggestion;
}

export function hideSuggestion(term: Terminal, state: LineInputState): void {
	if (state.suggestion) {
		term.write(ERASE_BELOW);
		state.suggestion = '';
	}
}

/**
 * Whether a tap in column `col`, `rowsBelowCursor` rows below the cursor, is meant for the
 * suggestion: on it, slightly beside it, or on the empty row right under it.
 */
export function isOnSuggestion(
	term: Terminal,
	state: LineInputState,
	col: number,
	rowsBelowCursor: number,
): boolean {
	if (!state.suggestion) {
		return false;
	}

	const first = cellOf(state, term.cols, state.cursor);
	const last = cellOf(state, term.cols, state.suggestion.length - 1);
	const tapped = first.row + rowsBelowCursor;
	if (tapped < first.row || tapped > last.row + 1) {
		return false;
	}

	const row = Math.min(tapped, last.row);
	const afterStart = row > first.row || col >= first.col - TAP_SLACK_COLS;
	const beforeEnd = row < last.row || col <= last.col + TAP_SLACK_COLS;
	return afterStart && beforeEnd;
}

/** Row (relative to the prompt) and column of input position `index`. */
function cellOf(state: LineInputState, cols: number, index: number): { row: number; col: number } {
	const offset = state.promptWidth + index;
	return { row: Math.floor(offset / cols), col: offset % cols };
}

/** Move the cursor to input position `index`, across wrapped rows if needed. */
export function moveCursorTo(term: Terminal, state: LineInputState, index: number): void {
	const from = cellOf(state, term.cols, state.cursor);
	const to = cellOf(state, term.cols, index);
	state.cursor = index;

	if (from.row === to.row && from.col === to.col) {
		return;
	}

	const rows = to.row - from.row;
	const vertical = rows < 0 ? `${CSI}${-rows}A` : rows > 0 ? `${CSI}${rows}B` : '';
	term.write(`${vertical}${CSI}${to.col + 1}G`);
}

/**
 * Text that ends exactly at the right edge leaves xterm's cursor waiting to wrap; writing a
 * space and backspace settles it at the start of the next row, where the maths expects it.
 */
function settleAtEdge(term: Terminal, state: LineInputState, length: number): string {
	return (state.promptWidth + length) % term.cols === 0 ? ' \b' : '';
}

/**
 * Rewrite the input from `start` onwards as `buffer`, erasing what was there. Leaves the cursor
 * at the end of the new input.
 */
function rewriteFrom(term: Terminal, state: LineInputState, start: number, buffer: string): void {
	moveCursorTo(term, state, start);

	const edge = buffer.length > start ? settleAtEdge(term, state, buffer.length) : '';
	term.write(`${buffer.slice(start)}${edge}${ERASE_BELOW}`);
	state.suggestion = '';

	state.buffer = buffer;
	state.cursor = buffer.length;
}

function deleteBeforeCursor(term: Terminal, state: LineInputState): void {
	const { buffer, cursor } = state;
	if (cursor === 0) {
		return;
	}

	rewriteFrom(term, state, cursor - 1, buffer.slice(0, cursor - 1) + buffer.slice(cursor));
	moveCursorTo(term, state, cursor - 1);
}

function deleteAtCursor(term: Terminal, state: LineInputState): void {
	const { buffer, cursor } = state;
	if (cursor >= buffer.length) {
		return;
	}

	rewriteFrom(term, state, cursor, buffer.slice(0, cursor) + buffer.slice(cursor + 1));
	moveCursorTo(term, state, cursor);
}

function moveCursorLeft(term: Terminal, state: LineInputState): void {
	moveCursorTo(term, state, Math.max(0, state.cursor - 1));
}

function moveCursorRight(term: Terminal, state: LineInputState): void {
	moveCursorTo(term, state, Math.min(state.buffer.length, state.cursor + 1));
}

function moveCursorHome(term: Terminal, state: LineInputState): void {
	moveCursorTo(term, state, 0);
}

function moveCursorEnd(term: Terminal, state: LineInputState): void {
	moveCursorTo(term, state, state.buffer.length);
}
