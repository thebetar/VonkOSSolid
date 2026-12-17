const BLOG_STATS_URL = '/scripts/blog.php';
const REQUEST_TIMEOUT_MS = 4000;

/** Views already counted this session, so re-opening a post does not count it again. */
const lastViewCounts = new Map<number, number | null>();

function toViewCount(value: unknown): number | null {
	const n = Number(value);
	return Number.isFinite(n) ? n : null;
}

async function fetchJson(url: string): Promise<unknown> {
	const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
	if (!res.ok) {
		throw new Error(`Request failed: ${res.status}`);
	}
	return res.json();
}

/** View counts for all posts, keyed by numeric id. Empty when the stats endpoint is unavailable. */
export async function fetchBlogViewCounts(): Promise<Map<number, number>> {
	const counts = new Map<number, number>();

	try {
		const data = await fetchJson(BLOG_STATS_URL);
		if (!Array.isArray(data)) {
			return counts;
		}

		for (const row of data) {
			if (!row || typeof row !== 'object') {
				continue;
			}

			const record = row as { id?: unknown; views?: unknown };
			const id = Number(record.id);
			const views = toViewCount(record.views);
			if (Number.isFinite(id) && views !== null) {
				counts.set(id, views);
			}
		}
	} catch {
		// Stats are optional; show the list without them.
	}

	return counts;
}

/** Count a view of post `id` (once per session) and return its updated view count. */
export async function trackBlogView(id: number): Promise<number | null> {
	if (lastViewCounts.has(id)) {
		return lastViewCounts.get(id) ?? null;
	}

	try {
		const data = await fetchJson(`${BLOG_STATS_URL}?id=${encodeURIComponent(String(id))}`);
		if (!data || typeof data !== 'object' || !('blog' in data)) {
			return null;
		}

		const views = toViewCount((data as { blog?: { views?: unknown } }).blog?.views);
		lastViewCounts.set(id, views);
		return views;
	} catch {
		return null;
	}
}

export function formatViewCount(views: number): string {
	return views === 1 ? '1 view' : `${views} views`;
}
