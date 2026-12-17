import { color, heading, muted, success } from '@/lib/ansi';
import { commandLink, linkCommands } from '@/lib/command-link';
import { commandHelpResult, isHelpArg } from '@/lib/commands/help';
import { fail, getSubcommand, ok } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';
import {
	applyCookieChoice,
	type CookieChoice,
	getCookieChoice,
	parseCookieChoice,
} from '@/lib/consent';

const STATUS_SUBCOMMANDS = new Set(['status', 'get']);

const CHOICE_LABELS: Record<CookieChoice, string> = {
	accept: color.brightGreen('accepted'),
	decline: color.yellow('declined'),
};

const COOKIE_COMMANDS = ['cookies accept', 'cookies decline', 'cookies status'];

/** Confirmation shown after changing the choice. */
const CHOICE_CONFIRMATIONS: Record<CookieChoice, string[]> = {
	accept: [
		success('Analytics cookies accepted.'),
		muted('SparkTracker is now enabled for this browser.'),
	],
	decline: [
		color.yellow('Analytics cookies declined.'),
		muted('Reload the page if tracking was already running this session.'),
		`${muted('Change later with ')}${commandLink('cookies accept')}`,
	],
};

function statusLines(choice: CookieChoice | null): string[] {
	const current = choice ? CHOICE_LABELS[choice] : muted('not set');

	return [
		heading('Cookies'),
		'',
		`Analytics cookies: ${current}`,
		'',
		linkCommands(
			'Usage: cookies accept | cookies decline | cookies status',
			COOKIE_COMMANDS,
			muted,
		),
	];
}

export function cookiesCommand(args: string[]): CommandResult {
	const { sub } = getSubcommand(args, 'status');

	if (isHelpArg(sub)) {
		return commandHelpResult('cookies');
	}

	if (STATUS_SUBCOMMANDS.has(sub)) {
		return ok(statusLines(getCookieChoice()), 'bottom');
	}

	const choice = parseCookieChoice(sub);

	if (!choice) {
		return fail(`Unknown cookies command: ${sub}`, 'Try: cookies help');
	}

	applyCookieChoice(choice);
	return ok([heading('Cookies'), '', ...CHOICE_CONFIRMATIONS[choice]], 'bottom');
}
