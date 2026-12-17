/**
 * - `page`: a fixed page at `/<name>`
 * - `collection`: `list` / `get <id>` with `/<path>` and `/<path>/<id>` URLs
 * - `custom`: its own arguments and URL mapping in routes.ts
 * - `shell`: a shell utility (ls, clear, …) without a URL of its own
 */
type CommandKind = 'page' | 'collection' | 'custom' | 'shell';

interface CommandCatalogEntry {
	name: string;
	aliases: string[];
	/** URL path segment; defaults to `name`. */
	path?: string;
	kind: CommandKind;
}

const COMMAND_CATALOG = [
	{ name: 'help', aliases: ['h', '?'], kind: 'page' },
	{ name: 'about', aliases: ['a'], kind: 'page' },
	{ name: 'contact', aliases: ['c'], kind: 'page' },
	{ name: 'now', aliases: ['n'], kind: 'page' },
	{ name: 'subscribe', aliases: ['sub'], kind: 'page' },
	{ name: 'cookies', aliases: ['cookie'], kind: 'page' },
	{ name: 'blog', aliases: ['blogs', 'b'], path: 'blogs', kind: 'collection' },
	{ name: 'experience', aliases: ['experiences', 'ex'], kind: 'collection' },
	{ name: 'projects', aliases: ['project', 'p'], kind: 'collection' },
	{ name: 'education', aliases: ['ed'], kind: 'collection' },
	{ name: 'skills', aliases: ['skill', 'sk'], kind: 'custom' },
	{ name: 'scripts', aliases: ['script', 'sc'], path: 'script', kind: 'custom' },
	{ name: 'resume', aliases: ['r'], kind: 'custom' },
	{ name: 'ls', aliases: ['dir'], kind: 'shell' },
	{ name: 'cd', aliases: [], kind: 'shell' },
	{ name: 'cat', aliases: [], kind: 'shell' },
	{ name: 'pwd', aliases: [], kind: 'shell' },
	{ name: 'grep', aliases: [], kind: 'shell' },
	{ name: 'history', aliases: [], kind: 'shell' },
	{ name: 'clear', aliases: ['cls'], kind: 'shell' },
	{ name: 'whoami', aliases: [], kind: 'shell' },
	{ name: 'neofetch', aliases: [], kind: 'shell' },
	{ name: 'gui', aliases: ['startx'], kind: 'shell' },
	{ name: 'theme', aliases: [], kind: 'shell' },
	{ name: 'crt', aliases: [], kind: 'shell' },
	{ name: 'reboot', aliases: [], kind: 'shell' },
] as const satisfies readonly CommandCatalogEntry[];

export type CatalogEntry = (typeof COMMAND_CATALOG)[number];

export type CommandName = CatalogEntry['name'];

/** Find a command by name or alias (case-insensitive). */
export function findCatalogEntry(query: string): CatalogEntry | undefined {
	const q = query.toLowerCase();

	return COMMAND_CATALOG.find(
		(entry) => entry.name === q || (entry.aliases as readonly string[]).includes(q),
	);
}

export function commandNames(): CommandName[] {
	return COMMAND_CATALOG.map((entry) => entry.name);
}

/** An alias worth completing: a word of its own, not a shorter or longer spelling of the name. */
function isDistinctAlias(name: string, alias: string): boolean {
	return /^[a-z]+$/.test(alias) && !name.startsWith(alias) && !alias.startsWith(name);
}

/** Words Tab completes in command position: names plus distinct aliases such as `startx`. */
export function completableCommandWords(): string[] {
	return COMMAND_CATALOG.flatMap((entry) => [
		entry.name,
		...(entry.aliases as readonly string[]).filter((alias) => isDistinctAlias(entry.name, alias)),
	]);
}

/** URL path segment for a command, e.g. `blogs` for `blog`. */
export function catalogPath(entry: CatalogEntry): string {
	return 'path' in entry ? entry.path : entry.name;
}
