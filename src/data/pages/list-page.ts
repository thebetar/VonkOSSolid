import { color, heading, muted, wrapStyled } from '@/lib/ansi';
import { commandLink } from '@/lib/command-link';
import { type ListPage, paginate, paginationFooter } from '@/lib/paginate';

interface CollectionListOptions<T> {
	title: string;
	command: string;
	items: T[];
	page: number;
	/** Render one entry; `idWidth` is the longest id on the page, for aligned columns. */
	renderItem: (item: T, idWidth: number) => string[];
}

/** One page of a collection list (`<command> list`), with a usage hint and page footer. */
export function collectionListPage<T extends { id: string }>({
	title,
	command,
	items,
	page,
	renderItem,
}: CollectionListOptions<T>): ListPage {
	const slice = paginate(items, page);
	const idWidth = Math.max(0, ...slice.items.map((item) => item.id.length));

	return {
		lines: [
			heading(title),
			...wrapStyled(
				`Newest first. Use: ${command} get <id>  |  ${command} list page <n|next|prev>`,
				muted,
			),
			'',
			...slice.items.flatMap((item) => [...renderItem(item, idWidth), '']),
			...paginationFooter(slice, `${command} list`),
		],
		page: slice.page,
	};
}

/** An entry id in a list, padded to `idWidth` and opening the entry when clicked. */
export function listItemId(command: string, id: string, idWidth: number): string {
	return commandLink(`${command} get ${id}`, color.yellow, id) + ' '.repeat(idWidth - id.length);
}

/**
 * Find the first item with a key equal to `query` (case-insensitive). With `partialMatch`,
 * fall back to the first item with a key that contains it.
 */
export function findEntry<T>(
	items: T[],
	query: string,
	getKeys: (item: T) => string[],
	{ partialMatch = false } = {},
): T | undefined {
	const q = query.trim().toLowerCase();
	const keyed = items.map((item) => ({
		item,
		keys: getKeys(item).map((key) => key.toLowerCase()),
	}));

	const exact = keyed.find(({ keys }) => keys.includes(q));
	if (exact || !partialMatch) {
		return exact?.item;
	}

	return keyed.find(({ keys }) => keys.some((key) => key.includes(q)))?.item;
}
