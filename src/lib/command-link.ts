import { accent, hyperlink, muted, type Style, wrapText } from '@/lib/ansi';
import { commandToPath } from '@/lib/routes';

/** Placeholders (`<id>`), elisions (`…`) and example addresses are not runnable as-is. */
const NOT_RUNNABLE = /[<>…@]/;

/** True when `command` can be run exactly as written, so it is safe to make clickable. */
export function isRunnableCommand(command: string): boolean {
	return command.trim() !== '' && !NOT_RUNNABLE.test(command);
}

/**
 * Link target that runs `command` when clicked: its shareable path when it has one,
 * otherwise `/?cmd=…`. The terminal's link handler turns both back into the command.
 */
export function commandUri(command: string): string {
	return commandToPath(command) ?? `/?cmd=${encodeURIComponent(command)}`;
}

/** `label` (default: the command itself) styled with `style`, running `command` when clicked. */
export function commandLink(command: string, style: Style = accent, label = command): string {
	return hyperlink(commandUri(command), style(label));
}

/** Hints such as `Try: blog list`; the command part becomes clickable. */
const COMMAND_HINT = /^(Try|Also|Back): (.+)$/;

/** A muted hint line; a runnable command after `Try:`, `Also:` or `Back:` is clickable. */
export function hintLine(hint: string): string {
	const match = COMMAND_HINT.exec(hint);
	if (!match || !isRunnableCommand(match[2])) {
		return muted(hint);
	}

	return `${muted(`${match[1]}: `)}${commandLink(match[2], muted)}`;
}

/** Muted tip under pages that points back to the command overview; `help` is clickable. */
export function helpTipLine(): string {
	return linkCommands('Tip: type help to see all commands', ['help'], muted);
}

const WORD_CHAR = /[\w-]/;

/** True when `text[start, end)` is not part of a longer word, e.g. `page 1` inside `page 12`. */
function isWholeWord(text: string, start: number, end: number): boolean {
	const before = start === 0 || !WORD_CHAR.test(text[start - 1]);
	const after = end >= text.length || !WORD_CHAR.test(text[end]);
	return before && after;
}

/** The longest of `commands` found in `text` at or after `from`, as the earliest match. */
function nextCommand(
	text: string,
	commands: string[],
	from: number,
): { index: number; command: string } | null {
	let best: { index: number; command: string } | null = null;

	for (const command of commands) {
		let index = text.indexOf(command, from);
		while (index >= 0 && !isWholeWord(text, index, index + command.length)) {
			index = text.indexOf(command, index + 1);
		}

		const isEarlier = best === null || index < best.index;
		const isLongerAtSameIndex =
			best !== null && index === best.index && command.length > best.command.length;
		if (index >= 0 && (isEarlier || isLongerAtSameIndex)) {
			best = { index, command };
		}
	}

	return best;
}

/**
 * Style plain `text` with `style`, turning every occurrence of one of `commands` into a
 * clickable command link with the same style. The visible text does not change.
 */
export function linkCommands(text: string, commands: string[], style: Style): string {
	const runnable = commands.filter(isRunnableCommand);
	let output = '';
	let position = 0;

	for (let match = nextCommand(text, runnable, 0); match; ) {
		if (match.index > position) {
			output += style(text.slice(position, match.index));
		}
		output += commandLink(match.command, style);
		position = match.index + match.command.length;
		match = nextCommand(text, runnable, position);
	}

	return position < text.length ? output + style(text.slice(position)) : output;
}

/** `wrapStyled` with clickable commands: wraps first, then links commands on each line. */
export function wrapLinked(text: string, style: Style, commands: string[]): string[] {
	return wrapText(text).map((line) => linkCommands(line, commands, style));
}
