import { error } from '@/lib/ansi';
import { helpTipLine, hintLine } from '@/lib/command-link';
import type { CommandResult, ScrollTarget } from '@/lib/commands/types';

/** Replace the screen with `lines`. */
export function ok(lines: string[], scrollTo: ScrollTarget = 'top'): CommandResult {
	return { action: 'print', lines, scrollTo };
}

/**
 * The lines a printed page shows: its own lines plus a tip that points back to `help`,
 * unless the result opts out. Added at render time, so a resize replay never doubles it.
 */
export function withHelpTip(result: CommandResult): string[] {
	const lines = result.lines ?? [];
	if (lines.length === 0 || result.hideHelpTip) {
		return lines;
	}

	// A page that ends with a blank line keeps that gap between the tip and the prompt.
	if (lines[lines.length - 1] === '') {
		return [...lines, helpTipLine(), ''];
	}

	return [...lines, '', helpTipLine()];
}

/** Add `lines` below the current output (used by the scripts REPL). */
export function append(lines: string[]): CommandResult {
	return { action: 'append', lines, scrollTo: 'bottom' };
}

function errorLines(message: string, hint?: string): string[] {
	return hint ? [error(message), hintLine(hint)] : [error(message)];
}

/** Show an error message, optionally followed by a muted hint. */
export function fail(message: string, hint?: string): CommandResult {
	return { ...ok(errorLines(message, hint)), hideHelpTip: true };
}

/** Like `fail`, but below the current output, as shell commands such as `ls` do. */
export function failInline(message: string, hint?: string): CommandResult {
	return append(errorLines(message, hint));
}

/** Take `flag <value>` out of args (flag matched case-insensitively). */
export function takeOption(
	args: string[],
	flag: string,
): { value: string | undefined; rest: string[] } {
	const index = args.findIndex((arg) => arg.toLowerCase() === flag);
	if (index < 0) {
		return { value: undefined, rest: args };
	}

	return {
		value: args[index + 1] ?? '',
		rest: [...args.slice(0, index), ...args.slice(index + 2)],
	};
}

/** Split args into a lowercased subcommand and the remaining args. */
export function getSubcommand(args: string[], fallback: string): { sub: string; rest: string[] } {
	const [first, ...rest] = args;
	return first === undefined ? { sub: fallback, rest: [] } : { sub: first.toLowerCase(), rest };
}

/** Remove the given flags (case-insensitive) from args and report whether any was present. */
export function stripFlags(args: string[], flags: string[]): { kept: string[]; hasFlag: boolean } {
	const flagSet = new Set(flags.map((flag) => flag.toLowerCase()));
	const kept = args.filter((part) => !flagSet.has(part.toLowerCase()));
	return { kept, hasFlag: kept.length < args.length };
}
