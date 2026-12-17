type CommandKind = 'page' | 'collection' | 'custom';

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

/** URL path segment for a command, e.g. `blogs` for `blog`. */
export function catalogPath(entry: CatalogEntry): string {
	return 'path' in entry ? entry.path : entry.name;
}
