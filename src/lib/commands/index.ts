import { getHelpText } from '@/data/os';
import { showAbout } from '@/data/pages/about';
import { listBlogTags, searchBlogs } from '@/data/pages/blog-search';
import { blogTagCounts, listBlogs, showBlog, showLatestBlog } from '@/data/pages/blogs';
import { showContact } from '@/data/pages/contact';
import { listEducation, showEducation } from '@/data/pages/education';
import { listExperience, showExperience } from '@/data/pages/experience';
import { showNow } from '@/data/pages/now';
import { listProjects, showProject } from '@/data/pages/projects';
import { type CommandName, findCatalogEntry } from '@/lib/commands/catalog';
import { collectionCommand } from '@/lib/commands/collection';
import { cookiesCommand } from '@/lib/commands/cookies';
import { catCommand, cdCommand, lsCommand, pwdCommand } from '@/lib/commands/files';
import { commandHelpResult, isHelpArg } from '@/lib/commands/help';
import { fail, ok } from '@/lib/commands/helpers';
import { historyCommand } from '@/lib/commands/history';
import { neofetchCommand } from '@/lib/commands/neofetch';
import { resumeCommand } from '@/lib/commands/resume';
import { scriptsCommand } from '@/lib/commands/scripts';
import { skillsCommand } from '@/lib/commands/skills';
import { subscribeCommand } from '@/lib/commands/subscribe';
import { clearCommand, guiCommand, rebootCommand, whoamiCommand } from '@/lib/commands/system';
import { crtCommand, themeCommand } from '@/lib/commands/theme';
import type { CommandResult } from '@/lib/commands/types';

export type { CommandResult, ScrollTarget } from '@/lib/commands/types';

type CommandHandler = (args: string[]) => CommandResult | Promise<CommandResult>;

/** `<name> help` shows the help page of the command instead of running it. */
function withHelp(name: CommandName, handler: CommandHandler): CommandHandler {
	return (args) => (isHelpArg(args[0]) ? commandHelpResult(name) : handler(args));
}

/** A command that prints a fixed page. */
function staticPage(name: CommandName, render: () => string[]): CommandHandler {
	return withHelp(name, () => ok(render()));
}

/** `blog search <term>` (and `grep <term>`). */
function blogSearch(args: string[], usage: string): CommandResult {
	const term = args.join(' ').trim();
	return term ? ok(searchBlogs(term)) : fail(`Usage: ${usage} <term>`, 'Try: blog tags');
}

/** `help` without arguments: the command overview, which needs no tip pointing to itself. */
function helpOverview(): CommandResult {
	return { ...ok(getHelpText()), hideHelpTip: true };
}

function grep(args: string[]): CommandResult {
	const result = blogSearch(args, 'grep');
	return args.length > 0 ? { ...result, canonical: `blog search ${args.join(' ')}` } : result;
}

const handlers: Record<CommandName, CommandHandler> = {
	help: (args) => (args[0] ? commandHelpResult(args[0]) : helpOverview()),
	about: staticPage('about', showAbout),
	contact: staticPage('contact', showContact),
	now: staticPage('now', showNow),
	subscribe: subscribeCommand,
	cookies: cookiesCommand,
	blog: (args) =>
		collectionCommand('blog', args, {
			list: listBlogs,
			get: showBlog,
			getLatest: showLatestBlog,
			tags: () => blogTagCounts().map(({ tag }) => tag),
			extra: {
				tags: () => ok(listBlogTags()),
				search: (rest) => blogSearch(rest, 'blog search'),
			},
		}),
	experience: (args) =>
		collectionCommand('experience', args, { list: listExperience, get: showExperience }),
	projects: (args) => collectionCommand('projects', args, { list: listProjects, get: showProject }),
	education: (args) =>
		collectionCommand('education', args, { list: listEducation, get: showEducation }),
	skills: skillsCommand,
	scripts: scriptsCommand,
	resume: resumeCommand,
	ls: withHelp('ls', lsCommand),
	cd: withHelp('cd', cdCommand),
	cat: withHelp('cat', (args) => catCommand(args, runCommand)),
	pwd: withHelp('pwd', pwdCommand),
	grep: withHelp('grep', grep),
	history: withHelp('history', historyCommand),
	clear: withHelp('clear', clearCommand),
	whoami: withHelp('whoami', whoamiCommand),
	neofetch: withHelp('neofetch', neofetchCommand),
	gui: withHelp('gui', guiCommand),
	theme: withHelp('theme', themeCommand),
	crt: withHelp('crt', crtCommand),
	reboot: withHelp('reboot', rebootCommand),
};

/** Parse and run one line of input. */
export async function runCommand(line: string): Promise<CommandResult> {
	const [command, ...args] = line.trim().split(/\s+/);

	if (!command) {
		return { action: 'none' };
	}

	const entry = findCatalogEntry(command);

	if (!entry) {
		return fail(
			`Unknown command: ${command.toLowerCase()}`,
			'Type help (or h) for available commands.',
		);
	}

	return handlers[entry.name](args);
}
