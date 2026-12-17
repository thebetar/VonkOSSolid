import { commandHelpResult, isHelpArg } from '@/lib/commands/help';
import { fail } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';

export type SubcommandHandler = (rest: string[]) => CommandResult | Promise<CommandResult>;

/**
 * Dispatch `<name> <sub> ...rest` to `handlers[sub]`. No arguments, or a help argument,
 * shows the command's help page.
 */
export async function runSubcommands(
	name: string,
	args: string[],
	handlers: Record<string, SubcommandHandler>,
): Promise<CommandResult> {
	const [first, ...rest] = args;

	if (first === undefined || isHelpArg(first)) {
		return commandHelpResult(name);
	}

	const sub = first.toLowerCase();
	const handler = handlers[sub];

	if (!handler) {
		return fail(`Unknown ${name} command: ${sub}`, `Try: ${name} help`);
	}

	return handler(rest);
}
