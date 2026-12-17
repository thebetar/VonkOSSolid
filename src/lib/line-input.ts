import type { Terminal } from '@xterm/xterm';

export interface LineInputState {
	buffer: string;
	cursor: number;
}

export type LineInputKeyResult = 'submit' | 'cancel' | 'handled' | 'ignored';

type EditAction = (term: Terminal, state: LineInputState) => void;

const ENTER = '\r';
const CTRL_C = 3;
const FIRST_PRINTABLE = 32;
const ESC = 0x1b;
const DEL = '\u007f';

/** Escape sequences that move the cursor `count` columns left or right. */
const cursorLeftBy = (count: number) => `\x1b[${count}D`;
const cursorRightBy = (count: number) => `\x1b[${count}C`;

/** Line-editing keys, keyed by the data xterm sends (covers common terminal variants). */
const EDIT_KEYS = new Map<string, EditAction>([
	['\u007f', deleteBeforeCursor], // Backspace
	['\b', deleteBeforeCursor],
	['\x1b[D', moveCursorLeft], // Arrow left
	['\x1bOD', moveCursorLeft],
	['\x1b[C', moveCursorRight], // Arrow right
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
	return { buffer: '', cursor: 0 };
}

export function resetLineInput(state: LineInputState): void {
	state.buffer = '';
	state.cursor = 0;
}

/**
 * Apply one key sequence from xterm to the line being edited, echoing the change.
 * Returns `submit` on Enter, `cancel` on Ctrl+C, `ignored` for other control characters,
 * and `handled` otherwise.
 */
export function handleLineInputKey(
	term: Terminal,
	data: string,
	state: LineInputState,
): LineInputKeyResult {
	if (data === ENTER) {
		term.writeln('');
		return 'submit';
	}

	const editAction = EDIT_KEYS.get(data);
	if (editAction) {
		editAction(term, state);
		return 'handled';
	}

	const code = data.charCodeAt(0);
	if (code === CTRL_C) {
		term.writeln('^C');
		resetLineInput(state);
		return 'cancel';
	}

	if (code === ESC || (data.length === 1 && code < FIRST_PRINTABLE)) {
		return 'ignored';
	}

	const text = toSingleLine(data);
	if (text) {
		insertText(term, state, text);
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

function insertText(term: Terminal, state: LineInputState, text: string): void {
	const before = state.buffer.slice(0, state.cursor);
	const after = state.buffer.slice(state.cursor);
	state.buffer = before + text + after;
	state.cursor += text.length;

	if (!after) {
		term.write(text);
		return;
	}

	// Redraw the tail after the insertion point, then move back to the cursor.
	term.write(text + after);
	term.write(cursorLeftBy(after.length));
}

function deleteBeforeCursor(term: Terminal, state: LineInputState): void {
	if (state.cursor === 0) {
		return;
	}

	const before = state.buffer.slice(0, state.cursor - 1);
	const after = state.buffer.slice(state.cursor);
	state.buffer = before + after;
	state.cursor -= 1;

	if (!after) {
		term.write('\b \b');
		return;
	}

	term.write(`\b${after} `);
	term.write(cursorLeftBy(after.length + 1));
}

function deleteAtCursor(term: Terminal, state: LineInputState): void {
	if (state.cursor >= state.buffer.length) {
		return;
	}

	const before = state.buffer.slice(0, state.cursor);
	const after = state.buffer.slice(state.cursor + 1);
	state.buffer = before + after;

	if (!after) {
		term.write('\x1b[P'); // Delete one character at the cursor
		return;
	}

	term.write(`${after} `);
	term.write(cursorLeftBy(after.length + 1));
}

function moveCursorLeft(term: Terminal, state: LineInputState): void {
	if (state.cursor === 0) {
		return;
	}

	state.cursor -= 1;
	term.write('\x1b[D');
}

function moveCursorRight(term: Terminal, state: LineInputState): void {
	if (state.cursor >= state.buffer.length) {
		return;
	}

	state.cursor += 1;
	term.write('\x1b[C');
}

function moveCursorHome(term: Terminal, state: LineInputState): void {
	if (state.cursor === 0) {
		return;
	}

	term.write(cursorLeftBy(state.cursor));
	state.cursor = 0;
}

function moveCursorEnd(term: Terminal, state: LineInputState): void {
	const remaining = state.buffer.length - state.cursor;
	if (remaining <= 0) {
		return;
	}

	term.write(cursorRightBy(remaining));
	state.cursor = state.buffer.length;
}
