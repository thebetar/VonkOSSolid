import { fail, ok, takeOption } from '@/lib/commands/helpers';
import { runSubcommands, type SubcommandHandler } from '@/lib/commands/subcommands';
import type { CommandResult } from '@/lib/commands/types';
import { type ListPage, parsePageArgs } from '@/lib/paginate';

type MaybePromise<T> = T | Promise<T>;

const TAG_FLAG = '--tag';

interface CollectionHandlers {
	list: (page: number, tag?: string) => MaybePromise<ListPage>;
	get: (id: string) => MaybePromise<string[] | null>;
	/** Enables `<name> get latest`. */
	getLatest?: () => MaybePromise<string[]>;
	/** Enables `<name> list --tag <tag>` for these tags. */
	tags?: () => string[];
	/** More subcommands next to `list` and `get`, e.g. `blog search`. */
	extra?: Record<string, SubcommandHandler>;
}

/** Last list page per collection (and tag) — used by `list page next|prev`. */
const listPageState = new Map<string, number>();

function listUsage(name: string, handlers: CollectionHandlers): string {
	const tagPart = handlers.tags ? ` [${TAG_FLAG} <tag>]` : '';
	return `Usage: ${name} list${tagPart} [page <n|next|prev>]`;
}

async function listCommand(
	name: string,
	rest: string[],
	handlers: CollectionHandlers,
): Promise<CommandResult> {
	const { value: tagArg, rest: pageArgs } = handlers.tags
		? takeOption(rest, TAG_FLAG)
		: { value: undefined, rest };
	const tag = tagArg?.toLowerCase();

	if (tag !== undefined && !handlers.tags?.().includes(tag)) {
		return tag ? fail(`Unknown tag: ${tag}`, `Try: ${name} tags`) : fail(listUsage(name, handlers));
	}

	const stateKey = tag ? `${name}#${tag}` : name;
	const parsed = parsePageArgs(pageArgs, listPageState.get(stateKey) ?? 1);

	if (parsed.rest.length > 0) {
		return fail(`Unexpected arguments: ${parsed.rest.join(' ')}`, listUsage(name, handlers));
	}

	const { lines, page } = await handlers.list(parsed.page, tag);
	listPageState.set(stateKey, page);
	return ok(lines);
}

/** `<name> list [page <n|next|prev>]` and `<name> get <id>` for a browsable collection. */
export function collectionCommand(
	name: string,
	args: string[],
	handlers: CollectionHandlers,
): Promise<CommandResult> {
	return runSubcommands(name, args, {
		...handlers.extra,
		list: (rest) => listCommand(name, rest, handlers),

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
