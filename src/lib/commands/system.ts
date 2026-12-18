import { os } from '@/data/os';
import { contact } from '@/data/pages/contact';
import { accent, color, heading, link, muted } from '@/lib/ansi';
import { commandLink } from '@/lib/command-link';
import { append, ok } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';

export function whoamiCommand(): CommandResult {
	return append([
		`${color.brightGreen(os.promptUser)} ${muted('— a visitor exploring')} ${color.white("Lars Vonk's portfolio")}`,
		`${muted('Want to know who built this? Try:')} ${commandLink('about', accent)}`,
	]);
}

export function clearCommand(): CommandResult {
	return { action: 'clear' };
}

export function rebootCommand(): CommandResult {
	return { action: 'reboot' };
}

/** `gui` / `startx`: leave the terminal for the graphical website. */
export function guiCommand(): CommandResult {
	const website = contact.website;

	return {
		...ok([
			heading('Starting graphical mode…'),
			'',
			color.white(`Opening ${website} in a new tab.`),
			`${muted('Nothing happened? Open it yourself:')} ${link(website, website)}`,
		]),
		openUrl: website,
		hideHelpTip: true,
	};
}
