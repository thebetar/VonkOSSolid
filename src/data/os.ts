import { color, heading, muted, wrapStyled } from '@/lib/ansi';
import { commandLink } from '@/lib/command-link';
import { commandSummaryLines, shellCommandNames, shellSummaryLines } from '@/lib/commands/help';
import { displayPath, getCwd } from '@/lib/fs';
import { isMobileViewport } from '@/lib/viewport';

export const os = {
	osName: 'VonkOS',
	promptUser: 'guest',
} as const;

/** `guest@VonkOS:~/blogs$ `, showing the working directory. */
export function getPrompt(): string {
	return `${color.brightGreen(`${os.promptUser}@${os.osName}`)}${color.brightBlue(`:${displayPath(getCwd())}$`)} `;
}

export function getScriptsPrompt(): string {
	return `${color.yellow('>')} `;
}

/** Example commands, each clickable. */
const TIPS: [string, string][] = [
	['latest blog', 'blog get latest'],
	['see experience', 'experience list'],
	['see resume', 'resume get default'],
	['command help', 'help blog'],
	['browse files', 'ls'],
];

function tipLines(): string[] {
	return [
		muted('Tip:'),
		...TIPS.map(([text, command]) => `  ${text.padEnd(16)}  ${commandLink(command)}`),
	];
}

/** Full command index (one line each). Details live on help <command>. */
export function getHelpText(): string[] {
	return [
		heading('Help'),
		'',
		...wrapStyled('Type help <command> for usage, options, and examples.', color.white),
		'',
		color.brightCyan('Commands:'),
		...commandSummaryLines(),
		'',
		color.brightCyan('Shell:'),
		...shellSummaryLines(),
		'',
		...tipLines(),
		'',
	];
}

/** Start screen: same command list on phone and desktop. */
export function getWelcomeText(): string[] {
	return [
		heading(`Welcome to ${os.osName}`),
		'',
		...wrapStyled(
			"This is Lars Vonk's portfolio website, presented as a terminal interface.",
			color.white,
		),
		...wrapStyled('Use the commands below, or help <command> for usage.', color.white),
		...wrapStyled(
			isMobileViewport()
				? 'While typing, tap the grey suggestion to accept it.'
				: 'While typing, → accepts the suggestion and ↑ / ↓ show other options. ↑ on an empty line is your history.',
			muted,
		),
		'',
		color.brightCyan('Commands:'),
		...commandSummaryLines(),
		'',
		color.brightCyan('Shell:'),
		...shellCommandNames(),
		'',
		...tipLines(),
		'',
	];
}
