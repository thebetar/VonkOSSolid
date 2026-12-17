import { isNarrowTerminal, muted, wrapStyled } from '@/lib/ansi';

const DEFAULT_PAGE_SIZE = 5;
const MOBILE_PAGE_SIZE = 4;

const NEXT_TOKENS = new Set(['n', 'next']);
const PREV_TOKENS = new Set(['p', 'prev', 'previous']);

/** A rendered list page and the page number actually shown (after clamping). */
export interface ListPage {
	lines: string[];
	page: number;
}

export interface PageSlice<T> {
	items: T[];
	page: number;
	totalPages: number;
	totalItems: number;
}

/** Smaller pages on narrow terminals so list views fit the viewport better. */
export function listPageSize(): number {
	return isNarrowTerminal() ? MOBILE_PAGE_SIZE : DEFAULT_PAGE_SIZE;
}

/** Return one page of `items`; out-of-range pages are clamped to the first/last page. */
export function paginate<T>(items: T[], page: number, pageSize = DEFAULT_PAGE_SIZE): PageSlice<T> {
	const totalItems = items.length;
	const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
	const safePage = Math.min(Math.max(page, 1), totalPages);
	const start = (safePage - 1) * pageSize;

	return {
		items: items.slice(start, start + pageSize),
		page: safePage,
		totalPages,
		totalItems,
	};
}

export function paginationFooter(slice: PageSlice<unknown>, commandHint: string): string[] {
	const { page, totalPages, totalItems } = slice;
	const lines = [`Page ${page}/${totalPages} · ${totalItems} items`];

	if (page < totalPages) {
		lines.push(`Next: ${commandHint} page next  ·  ${commandHint} page ${page + 1}`);
	}

	if (page > 1) {
		lines.push(`Prev: ${commandHint} page prev  ·  ${commandHint} page ${page - 1}`);
	}

	return ['', ...lines.flatMap((line) => wrapStyled(line, muted))];
}

/** Lowercase a page token and spell "previous" as "prev" (used in URLs and commands). */
export function normalizePageToken(token: string): string {
	const lower = token.toLowerCase();
	return lower === 'previous' ? 'prev' : lower;
}

export function isPageNavToken(token: string): boolean {
	const lower = token.toLowerCase();
	return NEXT_TOKENS.has(lower) || PREV_TOKENS.has(lower);
}

/** Parse `page <n|next|prev>` from args. Returns remaining args and page number (default 1). */
export function parsePageArgs(args: string[], currentPage = 1): { page: number; rest: string[] } {
	if (args[0]?.toLowerCase() !== 'page') {
		return { page: 1, rest: args };
	}

	const token = (args[1] ?? '').toLowerCase();
	const rest = args.slice(2);

	if (NEXT_TOKENS.has(token)) {
		return { page: currentPage + 1, rest };
	}

	if (PREV_TOKENS.has(token)) {
		return { page: Math.max(1, currentPage - 1), rest };
	}

	const n = Number(args[1]);
	if (!Number.isFinite(n) || n < 1) {
		return { page: 1, rest: args };
	}

	return { page: Math.floor(n), rest };
}
