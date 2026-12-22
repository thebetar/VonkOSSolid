import { findCatalogEntry } from '@/lib/commands/catalog';
import { THEME_NAMES } from '@/lib/theme';

export interface CommandUsage {
	args: string;
	description: string;
}

interface CommandHelpDocs {
	name: string;
	summary: string;
	about: string;
	usage: CommandUsage[];
	examples: string[];
	options?: CommandUsage[];
	notes?: string[];
}

export interface CommandHelpEntry extends CommandHelpDocs {
	aliases: string[];
	/** Shell utilities (ls, clear, …) are listed in their own section. */
	shell: boolean;
}

const COMMAND_HELP_DOCS: CommandHelpDocs[] = [
	{
		name: 'help',
		summary: 'Command list, or help for one command',
		about: 'Show available commands, or a short help page for one command.',
		usage: [
			{ args: '', description: 'List all commands' },
			{ args: '<command>', description: 'Help for one command' },
		],
		examples: ['help', 'help blog', 'help resume'],
	},
	{
		name: 'about',
		summary: 'About me',
		about: 'Short bio, current work, and what I am looking for.',
		usage: [{ args: '', description: 'Show the about page' }],
		examples: ['about'],
	},
	{
		name: 'contact',
		summary: 'Contact details',
		about: 'Email, GitHub, LinkedIn, and other links.',
		usage: [{ args: '', description: 'Show contact details' }],
		examples: ['contact'],
	},
	{
		name: 'now',
		summary: 'What I am working on now',
		about: 'Current side projects, work on this site and upcoming writing.',
		usage: [{ args: '', description: 'Show the now page' }],
		examples: ['now'],
	},
	{
		name: 'subscribe',
		summary: 'Notify me of new blog posts',
		about: 'Get an email when a new blog post is published.',
		usage: [
			{ args: '', description: 'Show current subscription' },
			{ args: '<email>', description: 'Subscribe an address' },
		],
		examples: ['subscribe you@example.com'],
	},
	{
		name: 'cookies',
		summary: 'Analytics cookie choice',
		about: 'Accept or decline analytics cookies (SparkTracker).',
		usage: [
			{ args: '', description: 'Show current choice' },
			{ args: 'accept', description: 'Allow analytics' },
			{ args: 'decline', description: 'Keep analytics off' },
			{ args: 'status', description: 'Same as cookies with no args' },
		],
		examples: ['cookies status', 'cookies accept', 'cookies decline'],
	},
	{
		name: 'blog',
		summary: 'Blog posts',
		about: 'Read blog posts, newest first. List to browse, get to open one.',
		usage: [
			{ args: '', description: 'This help page' },
			{ args: 'list [page <n|next|prev>]', description: 'List posts' },
			{ args: 'list --tag <tag> [page <n|next|prev>]', description: 'List posts with a tag' },
			{ args: 'get <id|slug|latest>', description: 'Show a full post' },
			{ args: 'tags', description: 'List all tags' },
			{ args: 'search <term>', description: 'Search titles, tags and text' },
		],
		examples: [
			'blog list',
			'blog get latest',
			'blog list page next',
			'blog tags',
			'blog list --tag development',
			'blog search mcp',
		],
	},
	{
		name: 'experience',
		summary: 'Work history',
		about: 'Roles and companies. List to browse, get to open one role.',
		usage: [
			{ args: '', description: 'This help page' },
			{ args: 'list [page <n|next|prev>]', description: 'List roles' },
			{ args: 'get <id>', description: 'Show one role' },
		],
		examples: ['experience list', 'experience get mikrocloud'],
	},
	{
		name: 'projects',
		summary: 'Projects',
		about: 'Personal and client projects. List to browse, get to open one.',
		usage: [
			{ args: '', description: 'This help page' },
			{ args: 'list [page <n|next|prev>]', description: 'List projects' },
			{ args: 'get <id>', description: 'Show one project' },
		],
		examples: ['projects list', 'projects get vonk-utils'],
	},
	{
		name: 'education',
		summary: 'Education',
		about: 'Degrees, courses, and certificates.',
		usage: [
			{ args: '', description: 'This help page' },
			{ args: 'list [page <n|next|prev>]', description: 'List entries' },
			{ args: 'get <id>', description: 'Show one entry' },
		],
		examples: ['education list', 'education get masters-csn'],
	},
	{
		name: 'skills',
		summary: 'Skills',
		about: 'Languages, tools, and other skills, grouped by category.',
		usage: [
			{ args: '', description: 'This help page' },
			{ args: 'list', description: 'Top skills' },
			{ args: 'get categories', description: 'List categories' },
			{ args: 'get <category>', description: 'Skills in a category' },
		],
		examples: ['skills list', 'skills get categories', 'skills get frameworks'],
	},
	{
		name: 'scripts',
		summary: 'JavaScript scratchpad',
		about: 'A small JS REPL. Named scripts last for this browser session.',
		usage: [
			{ args: '', description: 'This help page' },
			{ args: 'repl', description: 'Open the REPL' },
			{ args: 'list', description: 'List named scripts' },
			{ args: 'create <name>', description: 'Create and open a script' },
			{ args: 'update <name>', description: 'Edit a named script' },
			{ args: 'delete <name>', description: 'Delete a named script' },
			{ args: 'run <name>', description: 'Run a named script line by line' },
		],
		examples: ['scripts repl', 'scripts create demo', 'scripts run demo', 'scripts list'],
		notes: ['Leave the REPL with .exit or Ctrl+C.'],
	},
	{
		name: 'resume',
		summary: 'Resume text and PDF',
		about: 'Show resume text in the terminal. Add --download or -d to also save the matching PDF.',
		usage: [
			{ args: 'get default', description: 'Long English (default)' },
			{ args: 'get <short|long> <en|nl>', description: 'Choose length and language' },
			{ args: 'get … --download|-d', description: 'Show text and download PDF' },
		],
		examples: [
			'resume get default',
			'resume get long en --download',
			'resume get short en -d',
			'resume get long nl',
		],
		options: [
			{ args: 'short', description: 'Compact one-page style' },
			{ args: 'long', description: 'Full detailed version' },
			{ args: 'en', description: 'English' },
			{ args: 'nl', description: 'Dutch' },
		],
		notes: ['resume get  ≡  resume get default  ≡  resume get long en'],
	},
	{
		name: 'ls',
		summary: 'List files',
		about:
			'List a directory of the VonkOS file tree. Every file is a page of this site: open it with cat, or click it.',
		usage: [
			{ args: '', description: 'List the current directory' },
			{ args: '<path>', description: 'List another directory' },
		],
		examples: ['ls', 'ls ~/blogs', 'ls projects'],
	},
	{
		name: 'cd',
		summary: 'Change directory',
		about: 'Move around the file tree. The prompt shows where you are.',
		usage: [
			{ args: '', description: 'Go to the home directory (~)' },
			{ args: '<path>', description: 'Go to a directory: blogs, ~/projects, ..' },
		],
		examples: ['cd blogs', 'cd ..', 'cd ~'],
	},
	{
		name: 'cat',
		summary: 'Show a file',
		about:
			'Show a file from the file tree. Files are pages, so cat ~/blogs/mcp-tools.md shows the same post as blog get mcp-tools.',
		usage: [{ args: '<file>', description: 'Show a file' }],
		examples: ['cat about.txt', 'cat ~/now.txt', 'cat ~/blogs/mcp-tools.md'],
	},
	{
		name: 'pwd',
		summary: 'Print the working directory',
		about: 'Print the full path of the current directory.',
		usage: [{ args: '', description: 'Print the working directory' }],
		examples: ['pwd'],
	},
	{
		name: 'grep',
		summary: 'Search blog posts',
		about:
			'Search the titles, descriptions, tags and text of all blog posts (not case-sensitive). The same as blog search.',
		usage: [{ args: '<term>', description: 'Posts that contain the term' }],
		examples: ['grep mcp', 'grep raspberry pi'],
	},
	{
		name: 'history',
		summary: 'Commands you typed',
		about:
			'List the commands you typed, saved in this browser. At an empty prompt, the up and down arrows walk through them (after typing something, they show suggestions); click one to run it again.',
		usage: [
			{ args: '', description: 'List earlier commands' },
			{ args: 'clear', description: 'Forget them' },
		],
		examples: ['history', 'history clear'],
	},
	{
		name: 'clear',
		summary: 'Clear the screen',
		about: 'Clear the screen. Ctrl+L does the same and keeps what you are typing.',
		usage: [{ args: '', description: 'Clear the screen' }],
		examples: ['clear'],
	},
	{
		name: 'whoami',
		summary: 'Who you are here',
		about: 'Print the user you are logged in as.',
		usage: [{ args: '', description: 'Print your user' }],
		examples: ['whoami'],
	},
	{
		name: 'neofetch',
		summary: 'System information',
		about: 'Show VonkOS system information next to its logo.',
		usage: [{ args: '', description: 'Show system information' }],
		examples: ['neofetch'],
	},
	{
		name: 'gui',
		summary: 'Open the graphical website',
		about: 'Leave the terminal: opens vonkprogramming.nl in a new tab.',
		usage: [{ args: '', description: 'Open the website' }],
		examples: ['gui', 'startx'],
	},
	{
		name: 'theme',
		summary: 'Colour theme',
		about:
			'Switch between green, amber and white phosphor screens or the modern dark look. Your choice is saved in this browser.',
		usage: [
			{ args: '', description: 'Show the current theme and the list' },
			{ args: `<${THEME_NAMES.join('|')}>`, description: 'Switch theme' },
		],
		examples: ['theme', 'theme amber', 'theme modern'],
	},
	{
		name: 'crt',
		summary: 'CRT screen effect',
		about:
			'Scanlines, glow and a subtle flicker like an old monitor. On by default for the phosphor themes and off for modern; your choice is saved in this browser.',
		usage: [
			{ args: '', description: 'Show whether the effect is on' },
			{ args: '<on|off>', description: 'Switch the effect on or off' },
		],
		examples: ['crt off', 'crt on'],
	},
	{
		name: 'reboot',
		summary: 'Restart VonkOS',
		about: 'Clear the screen and play the boot sequence again.',
		usage: [{ args: '', description: 'Restart' }],
		examples: ['reboot'],
	},
];

/** Help docs with aliases taken from the command catalog. */
export const COMMAND_HELP: CommandHelpEntry[] = COMMAND_HELP_DOCS.map((docs) => {
	const entry = findCatalogEntry(docs.name);
	return { ...docs, aliases: [...(entry?.aliases ?? [])], shell: entry?.kind === 'shell' };
});

/** Help entry for a command name or alias. */
export function findCommandHelp(query: string): CommandHelpEntry | undefined {
	const catalog = findCatalogEntry(query);
	return catalog && COMMAND_HELP.find((entry) => entry.name === catalog.name);
}
