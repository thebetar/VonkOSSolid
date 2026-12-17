import { fail, ok } from '@/lib/commands/helpers';
import { runSubcommands } from '@/lib/commands/subcommands';
import type { CommandResult } from '@/lib/commands/types';
import { type ListPage, parsePageArgs } from '@/lib/paginate';

type MaybePromise<T> = T | Promise<T>;

interface CollectionHandlers {
	list: (page: number) => MaybePromise<ListPage>;
	get: (id: string) => MaybePromise<string[] | null>;
	/** Enables `<name> get latest`. */
	getLatest?: () => MaybePromise<string[]>;
}

/** Last list page per collection — used by `list page next|prev`. */
const listPageState = new Map<string, number>();

/** `<name> list [page <n|next|prev>]` and `<name> get <id>` for a browsable collection. */
export function collectionCommand(
	name: string,
	args: string[],
	handlers: CollectionHandlers,
): Promise<CommandResult> {
	return runSubcommands(name, args, {
		list: async (rest) => {
			const parsed = parsePageArgs(rest, listPageState.get(name) ?? 1);

			if (parsed.rest.length > 0) {
				return fail(
					`Unexpected arguments: ${parsed.rest.join(' ')}`,
					`Usage: ${name} list [page <n|next|prev>]`,
				);
			}

			const { lines, page } = await handlers.list(parsed.page);
			listPageState.set(name, page);
			return ok(lines);
		},

		get: async (rest) => {
			const id = rest.join(' ').trim();

			if (!id) {
				const hint = handlers.getLatest ? `Also: ${name} get latest` : `Try: ${name} list`;
				return fail(`Usage: ${name} get <id>`, hint);
			}

			if (handlers.getLatest && id.toLowerCase() === 'latest') {
				return ok(await handlers.getLatest());
			}

			const lines = await handlers.get(id);
			return lines ? ok(lines) : fail(`${name} item not found: ${id}`, `Try: ${name} list`);
		},
	});
}
