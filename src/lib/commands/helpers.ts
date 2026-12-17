import { error, muted } from '@/lib/ansi';
import type { CommandResult, ScrollTarget } from '@/lib/commands/types';

/** Replace the screen with `lines`. */
export function ok(lines: string[], scrollTo: ScrollTarget = 'top'): CommandResult {
	return { action: 'print', lines, scrollTo };
}

/** Add `lines` below the current output (used by the scripts REPL). */
export function append(lines: string[]): CommandResult {
	return { action: 'append', lines, scrollTo: 'bottom' };
}

/** Show an error message, optionally followed by a muted hint. */
export function fail(message: string, hint?: string): CommandResult {
	const lines = hint ? [error(message), muted(hint)] : [error(message)];
	return ok(lines);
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
