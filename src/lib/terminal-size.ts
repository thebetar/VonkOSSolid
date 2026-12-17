export interface TerminalSize {
	cols: number;
	rows: number;
}

/** Live terminal size in cells; kept in sync by the terminal session (80×24 until then). */
let size: TerminalSize = { cols: 80, rows: 24 };

export function setTerminalSize(cols: number, rows: number): void {
	size = { cols, rows };
}

export function getTerminalSize(): TerminalSize {
	return size;
}
