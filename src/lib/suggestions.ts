import { findCatalogEntry } from '@/lib/commands/catalog';
import { matchingOptions } from '@/lib/completion';

/**
 * Suggestions for the line being typed, like zsh-autosuggestions but based on what the commands
 * accept: the first one is shown greyed out behind the cursor and ↑ / ↓ cycle through all.
 */

/** Options that finish the last word: `re` → `resume`, `reboot`. */
function finishedWords(input: string): string[] {
	const { start, candidates } = matchingOptions(input);
	return candidates.map((candidate) => input.slice(0, start) + candidate);
}

/** Once the last word is complete, what can follow it: `blog` → `blog list`, `blog get`, … */
function nextWords(input: string): string[] {
	const isComplete = finishedWords(input).some(
		(line) => line.toLowerCase() === input.toLowerCase(),
	);
	const base = /\s$/.test(input) ? input : isComplete ? `${input} ` : null;

	// Every command takes `help`, so it is only suggested once it is being typed.
	return base === null ? [] : finishedWords(base).filter((line) => line !== `${base}help`);
}

/** Earlier lines that start with `input`, newest first. */
function earlierLines(input: string, history: readonly string[]): string[] {
	const prefix = input.toLowerCase();
	return history.filter((line) => line.toLowerCase().startsWith(prefix)).reverse();
}

function longerThan(input: string, lines: string[]): string[] {
	return [...new Set(lines)].filter((line) => line.length > input.length);
}

/** Lines to suggest for a REPL, which has no commands to offer: earlier lines only. */
export function suggestFromHistory(input: string, history: readonly string[]): string[] {
	return input.trim() ? longerThan(input, earlierLines(input, history)) : [];
}

/**
 * Lines to suggest for `input` at the shell prompt: the options of the command in the order of
 * its help page, then earlier lines (which also cover free text such as search terms).
 */
export function suggestCommands(input: string, history: readonly string[]): string[] {
	if (!input.trim()) {
		return [];
	}

	const options = /\s$/.test(input) ? [] : finishedWords(input);
	const earlier = earlierLines(input, history).filter((line) =>
		findCatalogEntry(line.split(/\s+/)[0]),
	);
	return longerThan(input, [...options, ...nextWords(input), ...earlier]);
}
