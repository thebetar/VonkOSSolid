import {
	COMMAND_HELP,
	type CommandHelpEntry,
	type CommandUsage,
	findCommandHelp,
} from '@/data/command-help';
import {
	accent,
	color,
	getWrapWidth,
	heading,
	isNarrowTerminal,
	muted,
	NARROW_WRAP_WIDTH,
	wrapStyled,
} from '@/lib/ansi';
import { commandLink, isRunnableCommand } from '@/lib/command-link';
import { fail, ok } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';

const HELP_ARGS = new Set(['help', '-h', '--help', '?']);

/** Descriptions line up in this column (wider terminals only; narrow ones stack them). */
const DESCRIPTION_COLUMN = NARROW_WRAP_WIDTH;

interface HelpRow {
	command: string;
	description: string;
	alias?: string;
	args?: string;
	/** Command to run when the command name is clicked. */
	target?: string;
}

export function isHelpArg(value: string | undefined): boolean {
	return value !== undefined && HELP_ARGS.has(value.toLowerCase());
}

/** Help row: yellow command, magenta `(alias)`, args, then the description. */
function formatHelpRow({ command, description, alias = '', args = '', target }: HelpRow): string[] {
	const argsPart = args ? `  ${args}` : '';
	const aliasText = alias ? `(${alias})` : '';
	const visible = alias ? `${command} ${aliasText}${argsPart}` : `${command}${argsPart}`;
	const styledAlias = alias ? ` ${color.magenta(aliasText)}` : '';
	const styledCommand = target ? commandLink(target, color.yellow, command) : color.yellow(command);
	const commandLine = `  ${styledCommand}${styledAlias}${argsPart}`;

	const tooLong = visible.length + 4 + description.length > getWrapWidth();
	if (isNarrowTerminal() || tooLong) {
		return [commandLine, muted(`    ${description}`)];
	}

	const pad = ' '.repeat(Math.max(2, DESCRIPTION_COLUMN - visible.length));
	return [`${commandLine}${pad}${muted(description)}`];
}

/** Short form shown in parentheses on the command list, e.g. `sc` for scripts. */
function shorthandAlias(aliases: string[]): string {
	return aliases.reduce(
		(shortest, alias) => (alias.length < shortest.length ? alias : shortest),
		aliases[0] ?? '',
	);
}

/**
 * Clicking a command in an overview runs it; shell utilities, which mostly need arguments
 * or change state (clear, reboot), open their help page instead.
 */
function overviewTarget(entry: CommandHelpEntry): string {
	return entry.shell ? `help ${entry.name}` : entry.name;
}

function summaryRows(entries: CommandHelpEntry[]): string[] {
	return entries.flatMap((entry) =>
		formatHelpRow({
			command: entry.name,
			alias: shorthandAlias(entry.aliases),
			description: entry.summary,
			target: overviewTarget(entry),
		}),
	);
}

/** One row per portfolio command (about, blog, resume, …). */
export function commandSummaryLines(): string[] {
	return summaryRows(COMMAND_HELP.filter((entry) => !entry.shell));
}

/** One row per shell utility (ls, cd, history, …). */
export function shellSummaryLines(): string[] {
	return summaryRows(COMMAND_HELP.filter((entry) => entry.shell));
}

/** The shell utilities as a compact, wrapped row of names (for the welcome screen). */
export function shellCommandNames(): string[] {
	const lines: string[] = [];
	let line = '';
	let width = 0;

	for (const entry of COMMAND_HELP.filter((help) => help.shell)) {
		const itemWidth = entry.name.length + 2;
		if (width > 0 && width + itemWidth > getWrapWidth()) {
			lines.push(line);
			line = '';
			width = 0;
		}

		line += `  ${commandLink(overviewTarget(entry), color.yellow, entry.name)}`;
		width += itemWidth;
	}

	return line ? [...lines, line] : lines;
}

function usageRows(command: string, rows: CommandUsage[]): string[] {
	return rows.flatMap(({ args, description }) => formatHelpRow({ command, args, description }));
}

function section(title: string, lines: string[]): string[] {
	return lines.length > 0 ? ['', color.brightCyan(title), ...lines] : [];
}

function renderCommandHelp(entry: CommandHelpEntry): string[] {
	const { name, aliases, options = [], examples, notes = [] } = entry;
	const helpRow =
		name === 'help'
			? []
			: formatHelpRow({ command: name, args: 'help', description: 'This message' });

	return [
		heading(`Help · ${name}`),
		...(aliases.length > 0 ? [muted(`Alias: ${aliases.join(', ')}`)] : []),
		'',
		...wrapStyled(entry.about, color.white),
		'',
		color.brightCyan('Usage'),
		...usageRows(name, entry.usage),
		...helpRow,
		...section(
			'Options',
			options.flatMap((option) =>
				formatHelpRow({ command: option.args, description: option.description }),
			),
		),
		...section(
			'Examples',
			examples.map(
				(example) => `  ${isRunnableCommand(example) ? commandLink(example) : accent(example)}`,
			),
		),
		...(notes.length > 0 ? ['', ...notes.flatMap((note) => wrapStyled(note, muted))] : []),
		'',
	];
}

/** Help page for one command (by name or alias), or an error for unknown commands. */
export function commandHelpResult(query: string): CommandResult {
	const entry = findCommandHelp(query);
	if (!entry) {
		return fail(`Unknown command: ${query}`, 'Type help for available commands.');
	}

	return ok(renderCommandHelp(entry));
}
