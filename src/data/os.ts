import { accent, color, heading, muted, wrapStyled } from '@/lib/ansi';
import { commandSummaryLines } from '@/lib/commands/help';

export const os = {
	osName: 'VonkOS',
	promptUser: 'guest',
} as const;

export function getPrompt(): string {
	return `${color.brightGreen(`${os.promptUser}@${os.osName}`)}${color.brightBlue(':~$')} `;
}

export function getScriptsPrompt(): string {
	return `${color.yellow('>')} `;
}

function tipLines(): string[] {
	return [
		muted('Tip:'),
		`  latest blog       ${accent('blog get latest')}`,
		`  see experience    ${accent('experience list')}`,
		`  see resume        ${accent('resume get default')}`,
		`  command help      ${accent('help blog')}`,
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
		'',
		color.brightCyan('Commands:'),
		...commandSummaryLines(),
		'',
		...tipLines(),
		'',
	];
}
