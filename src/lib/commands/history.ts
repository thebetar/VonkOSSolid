import { color, muted } from '@/lib/ansi';
import { commandLink } from '@/lib/command-link';
import { append, failInline } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';
import { shellHistory } from '@/lib/history';

/** `history` lists earlier commands (click one to run it again); `history clear` forgets them. */
export function historyCommand(args: string[]): CommandResult {
	const [sub] = args.map((arg) => arg.toLowerCase());

	if (sub === 'clear' || sub === '-c') {
		shellHistory.clear();
		return append([muted('History cleared.')]);
	}

	if (sub !== undefined) {
		return failInline(`history: unknown option: ${sub}`, 'Try: help history');
	}

	const entries = shellHistory.list();
	const numberWidth = String(entries.length).length;

	return append(
		entries.map(
			(entry, index) =>
				`  ${color.dim(String(index + 1).padStart(numberWidth))}  ${commandLink(entry, color.white)}`,
		),
	);
}
