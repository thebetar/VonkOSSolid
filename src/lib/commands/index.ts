import { getHelpText } from '@/data/os';
import { showAbout } from '@/data/pages/about';
import { listBlogs, showBlog, showLatestBlog } from '@/data/pages/blogs';
import { showContact } from '@/data/pages/contact';
import { listEducation, showEducation } from '@/data/pages/education';
import { listExperience, showExperience } from '@/data/pages/experience';
import { showNow } from '@/data/pages/now';
import { listProjects, showProject } from '@/data/pages/projects';
import { type CommandName, findCatalogEntry } from '@/lib/commands/catalog';
import { collectionCommand } from '@/lib/commands/collection';
import { cookiesCommand } from '@/lib/commands/cookies';
import { commandHelpResult, isHelpArg } from '@/lib/commands/help';
import { fail, ok } from '@/lib/commands/helpers';
import { resumeCommand } from '@/lib/commands/resume';
import { scriptsCommand } from '@/lib/commands/scripts';
import { skillsCommand } from '@/lib/commands/skills';
import { subscribeCommand } from '@/lib/commands/subscribe';
import type { CommandResult } from '@/lib/commands/types';

export type { CommandResult, ScrollTarget } from '@/lib/commands/types';

type CommandHandler = (args: string[]) => CommandResult | Promise<CommandResult>;

/** A command that prints a fixed page, or its help page for `<name> help`. */
function staticPage(name: CommandName, render: () => string[]): CommandHandler {
	return (args) => (isHelpArg(args[0]) ? commandHelpResult(name) : ok(render()));
}

const handlers: Record<CommandName, CommandHandler> = {
	help: (args) => (args[0] ? commandHelpResult(args[0]) : ok(getHelpText())),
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
		}),
	experience: (args) =>
		collectionCommand('experience', args, { list: listExperience, get: showExperience }),
	projects: (args) => collectionCommand('projects', args, { list: listProjects, get: showProject }),
	education: (args) =>
		collectionCommand('education', args, { list: listEducation, get: showEducation }),
	skills: skillsCommand,
	scripts: scriptsCommand,
	resume: resumeCommand,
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
