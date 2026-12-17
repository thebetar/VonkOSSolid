import {
	type BlogEntry,
	blogs,
	blogTagCounts,
	renderBlogSummary,
	tagCommand,
} from '@/data/pages/blogs';
import {
	type Cell,
	collapseWhitespace,
	color,
	formatColumns,
	getWrapWidth,
	heading,
	muted,
	wrapStyled,
	wrapText,
} from '@/lib/ansi';
import { commandLink, wrapLinked } from '@/lib/command-link';

/** Show at most this many search results; a longer term narrows them down. */
const MAX_RESULTS = 10;
/** Characters of context shown on each side of the first match. */
const SNIPPET_CONTEXT = 60;

const highlight = (text: string) => color.bold(color.brightYellow(text));

export function listBlogTags(): string[] {
	const cells: Cell[] = blogTagCounts().map(({ tag, count }) => ({
		text: `#${tag} (${count})`,
		style: (text) => commandLink(tagCommand(tag), color.yellow, text),
	}));

	return [
		heading('Blog tags'),
		...wrapStyled('Show the posts with a tag: blog list --tag <tag>', muted),
		'',
		...formatColumns(cells, getWrapWidth()),
		'',
		...wrapLinked('Example: blog list --tag development', muted, ['blog list --tag development']),
	];
}

/** The post's searchable body text, without markdown markers and image placeholders. */
function plainContent(blog: BlogEntry): string {
	return collapseWhitespace(
		blog.content.replace(/\[Image:[^\]]*\]/g, ' ').replace(/^\s*(#+ |- |NOTE: )/gm, ''),
	);
}

function matches(blog: BlogEntry, term: string): boolean {
	const fields = [blog.title, blog.description, blog.tags.join(' '), blog.content];
	return fields.some((field) => field.toLowerCase().includes(term));
}

/** Text around the first match in the description or the body, or '' when only the title or tags match. */
function snippet(blog: BlogEntry, term: string): string {
	for (const text of [blog.description, plainContent(blog)]) {
		const index = text.toLowerCase().indexOf(term);
		if (index < 0) {
			continue;
		}

		const start = Math.max(0, index - SNIPPET_CONTEXT);
		const end = Math.min(text.length, index + term.length + SNIPPET_CONTEXT);
		const prefix = start > 0 ? '…' : '';
		const suffix = end < text.length ? '…' : '';
		return `${prefix}${text.slice(start, end).trim()}${suffix}`;
	}

	return '';
}

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Style `line` as body text with every occurrence of `term` highlighted. */
function highlightLine(line: string, term: string): string {
	return line
		.split(new RegExp(`(${escapeRegExp(term)})`, 'i'))
		.map((part, index) => (index % 2 === 1 ? highlight(part) : color.white(part)))
		.join('');
}

function renderResult(blog: BlogEntry, term: string): string[] {
	const snippetLines = wrapText(snippet(blog, term), getWrapWidth() - 4)
		.filter(Boolean)
		.map((line) => `    ${highlightLine(line, term)}`);

	return [...renderBlogSummary(blog), ...snippetLines, ''];
}

/** Posts whose title, description, tags or body contain `query` (case-insensitive). */
export function searchBlogs(query: string): string[] {
	const term = collapseWhitespace(query).toLowerCase();
	const found = blogs.filter((blog) => matches(blog, term));
	const shown = found.slice(0, MAX_RESULTS);
	const summary =
		found.length > MAX_RESULTS
			? `${found.length} posts match "${term}", showing the newest ${MAX_RESULTS}. Add a word to narrow it down.`
			: `${found.length} ${found.length === 1 ? 'post matches' : 'posts match'} "${term}".`;

	return [
		heading(`Blog search · ${term}`),
		...wrapStyled(summary, muted),
		'',
		...shown.flatMap((blog) => renderResult(blog, term)),
		...wrapLinked('Open one: blog get <id|slug>  |  All posts: blog list', muted, ['blog list']),
	];
}
