import { findCommandHelp } from '@/data/command-help';
import { blogs, blogTagCounts } from '@/data/pages/blogs';
import { education } from '@/data/pages/education';
import { experience } from '@/data/pages/experience';
import { projects } from '@/data/pages/projects';
import { skillCategoryTokens } from '@/data/pages/skills';
import {
	type CommandName,
	commandNames,
	completableCommandWords,
	findCatalogEntry,
} from '@/lib/commands/catalog';
import { scriptNames } from '@/lib/commands/scripts';
import { findNode, resolvePath, sortedChildren } from '@/lib/fs';

/**
 * Tab completion, built from the command catalog and the usage rows in the help docs:
 * `get <id|slug|latest>` offers `latest` plus the values of the `<id>` and `<slug>` placeholders.
 */

export interface Completion {
	/** Where the word being completed starts in the text before the cursor. */
	start: number;
	/** Possible replacements for that word. */
	candidates: string[];
}

type ValueProvider = (command: CommandName, word: string) => string[];

/** Ids that `<name> get` accepts, per collection (blog posts use their slug). */
const COLLECTION_IDS: Partial<Record<CommandName, () => string[]>> = {
	blog: () => blogs.map((blog) => blog.slug),
	experience: () => experience.map((entry) => entry.id),
	projects: () => projects.map((project) => project.id),
	education: () => education.map((entry) => entry.id),
};

/** Values for `<placeholder>` names in help usage rows; placeholders not listed get none. */
const PLACEHOLDER_VALUES: Record<string, ValueProvider> = {
	id: (command) => COLLECTION_IDS[command]?.() ?? [],
	slug: () => blogs.map((blog) => blog.slug),
	command: () => commandNames(),
	category: () => skillCategoryTokens(),
	name: () => scriptNames(),
	n: () => [], // A page number, not the letter.
	tag: () => blogTagCounts().map(({ tag }) => tag),
	path: (_command, word) => pathCandidates(word, true),
	file: (_command, word) => pathCandidates(word, false),
};

/** `<a|b>` → [`a`, `b`]; plain words stay as they are. */
function alternatives(token: string): { values: string[]; isPlaceholder: boolean } {
	const isPlaceholder = token.startsWith('<') && token.endsWith('>');
	const inner = isPlaceholder ? token.slice(1, -1) : token;
	return { values: inner.split('|'), isPlaceholder };
}

/** Values a usage token offers: literal words, or the values of placeholders it names. */
function tokenValues(command: CommandName, token: string, word: string): string[] {
	const { values, isPlaceholder } = alternatives(token);

	return values.flatMap((value) => {
		if (Object.hasOwn(PLACEHOLDER_VALUES, value)) {
			return PLACEHOLDER_VALUES[value](command, word);
		}
		// A lone `<email>` or `<term>` is free text; inside `<n|next|prev>` the words are literal.
		return isPlaceholder && values.length === 1 ? [] : [value];
	});
}

function tokenAccepts(token: string, arg: string): boolean {
	const { values, isPlaceholder } = alternatives(token);
	// `<term>` and `<id|latest>` stand for any text; `<short|long>` only for those words.
	const isFreeText =
		isPlaceholder &&
		(values.length === 1 || values.some((value) => Object.hasOwn(PLACEHOLDER_VALUES, value)));
	return isFreeText || values.some((value) => value.toLowerCase() === arg.toLowerCase());
}

/** Usage rows of a command as token lists; optional parts (`[…]`) count as present. */
function usagePatterns(command: CommandName): string[][] {
	const rows = findCommandHelp(command)?.usage ?? [];
	return [...rows.map((row) => row.args), 'help']
		.filter((args) => !args.includes('…'))
		.map((args) => args.replace(/[[\]]/g, '').split(/\s+/).filter(Boolean));
}

function argumentCandidates(command: CommandName, args: string[], word: string): string[] {
	return usagePatterns(command).flatMap((tokens) => {
		const fits =
			tokens.length > args.length && args.every((arg, i) => tokenAccepts(tokens[i], arg));
		return fits ? tokenValues(command, tokens[args.length], word) : [];
	});
}

/** Entries of the directory `word` points into, as `dir/name` (directories end in `/`). */
function pathCandidates(word: string, directoriesOnly: boolean): string[] {
	const slash = word.lastIndexOf('/');
	const dirPart = word.slice(0, slash + 1);
	const path = resolvePath(dirPart || '.');
	const directory = path && findNode(path);

	if (directory?.kind !== 'dir') {
		return [];
	}

	return sortedChildren(directory)
		.filter((node) => !directoriesOnly || node.kind === 'dir')
		.map((node) => `${dirPart}${node.name}${node.kind === 'dir' ? '/' : ''}`);
}

/**
 * Options for the last word of `beforeCursor` (the input up to the cursor), in the order of the
 * catalog and the help pages.
 */
export function matchingOptions(beforeCursor: string): Completion {
	const word = /\S*$/.exec(beforeCursor)?.[0] ?? '';
	const start = beforeCursor.length - word.length;
	const [commandWord, ...args] = beforeCursor.slice(0, start).trim().split(/\s+/).filter(Boolean);
	const entry = commandWord ? findCatalogEntry(commandWord) : undefined;

	if (commandWord && !entry) {
		return { start, candidates: [] };
	}

	const options = entry ? argumentCandidates(entry.name, args, word) : completableCommandWords();
	const prefix = word.toLowerCase();
	const candidates = [...new Set(options)].filter((option) =>
		option.toLowerCase().startsWith(prefix),
	);

	return { start, candidates };
}

/** Tab completion of the last word of `beforeCursor`, candidates sorted. */
export function completeLine(beforeCursor: string): Completion {
	const { start, candidates } = matchingOptions(beforeCursor);
	return { start, candidates: candidates.sort((a, b) => a.localeCompare(b)) };
}

/** Longest prefix shared by all candidates (case-sensitive). */
export function commonPrefix(candidates: string[]): string {
	return candidates.reduce((prefix, candidate) => {
		let length = 0;
		while (length < prefix.length && prefix[length] === candidate[length]) {
			length += 1;
		}
		return prefix.slice(0, length);
	});
}

/** How a candidate is shown in the list: the last path segment, like bash does. */
export function candidateLabel(candidate: string): string {
	return candidate.replace(/^.*\/(?=.)/, '');
}

/**
 * Text that replaces the word being completed: the only candidate (plus a space, unless it is
 * a directory), or the longer prefix all candidates share. Null when Tab cannot add anything.
 */
export function completionReplacement(word: string, candidates: string[]): string | null {
	if (candidates.length === 1) {
		const [only] = candidates;
		return only.endsWith('/') ? only : `${only} `;
	}

	const shared = candidates.length > 1 ? commonPrefix(candidates) : '';
	return shared.length > word.length ? shared : null;
}
