import type { BlogEntry } from '@/data/pages/blogs/types';
import { findEntry } from '@/data/pages/list-page';
import {
	accent,
	color,
	getWrapWidth,
	heading,
	label,
	link,
	muted,
	type Style,
	strong,
	wrapIndented,
	wrapStyled,
	wrapText,
} from '@/lib/ansi';
import { fetchBlogViewCounts, formatViewCount, trackBlogView } from '@/lib/blog-stats';
import { commandLink, wrapLinked } from '@/lib/command-link';
import { renderMarkdown } from '@/lib/markdown';
import { type ListPage, listPageSize, paginate, paginationFooter } from '@/lib/paginate';

export type { BlogEntry } from '@/data/pages/blogs/types';

/** Detail-page values line up after `Label:  `; wrapped continuation lines use this indent. */
const FIELD_INDENT = '        ';

const blogModules = import.meta.glob<BlogEntry>(['./*.ts', '!./index.ts', '!./types.ts'], {
	eager: true,
	import: 'default',
});

/** All posts, newest first. Every other file in this folder default-exports one post. */
export const blogs: BlogEntry[] = Object.values(blogModules).sort(
	(a, b) => b.numericId - a.numericId,
);

/** Find a post by id, slug or title, falling back to a partial match on its URL. */
export function findBlog(query: string): BlogEntry | undefined {
	const q = query.trim().toLowerCase();

	return (
		findEntry(blogs, q, (blog) => [blog.id, blog.slug, blog.title]) ??
		blogs.find((blog) => blog.link.toLowerCase().includes(q))
	);
}

/** Command that lists the posts with `tag`. */
export function tagCommand(tag: string): string {
	return `blog list --tag ${tag}`;
}

/** `#tag #tag` wrapped to `width` columns, each tag clickable. */
function tagLines(blog: BlogEntry, width: number, style: Style): string[] {
	const labels = blog.tags.map((tag) => `#${tag}`).join(' ');

	return wrapText(labels, width).map((line) =>
		line
			.split(' ')
			.map((tagLabel) => commandLink(tagCommand(tagLabel.slice(1)), style, tagLabel))
			.join(' '),
	);
}

/** The top of a post in a list: number and title (click to open), date, slug, views and tags. */
export function renderBlogSummary(blog: BlogEntry, views?: number): string[] {
	const open = `blog get ${blog.slug}`;
	const id = blog.id.padStart(2);
	const titleIndent = ' '.repeat(id.length + 2);
	const [firstTitleLine = '', ...moreTitleLines] = wrapText(
		blog.title,
		Math.max(16, getWrapWidth() - titleIndent.length),
	);
	const viewsPart =
		views === undefined ? '' : `  ${color.gray('·')} ${color.yellow(formatViewCount(views))}`;

	return [
		`${commandLink(open, color.yellow, id)}  ${commandLink(open, strong, firstTitleLine)}`,
		...moreTitleLines.map((line) => `${titleIndent}${commandLink(open, strong, line)}`),
		`    ${color.dim(blog.date)}  ${commandLink(open, color.blue, blog.slug)}${viewsPart}`,
		...tagLines(blog, getWrapWidth() - 4, muted).map((line) => `    ${line}`),
	];
}

function renderListItem(blog: BlogEntry, views: number | undefined): string[] {
	return [...renderBlogSummary(blog, views), ...wrapIndented(blog.description, color.white, 4), ''];
}

/** Tags with the number of posts that have them, most used first. */
export function blogTagCounts(): { tag: string; count: number }[] {
	const counts = new Map<string, number>();
	for (const tag of blogs.flatMap((blog) => blog.tags)) {
		counts.set(tag, (counts.get(tag) ?? 0) + 1);
	}

	return [...counts]
		.map(([tag, count]) => ({ tag, count }))
		.sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

function listHeader(tag: string | undefined, count: number): string[] {
	if (!tag) {
		return wrapStyled(
			'Newest first. Use: blog get <id|slug|latest>  |  blog list page <n|next|prev>',
			muted,
		);
	}

	return wrapLinked(
		`${count} posts tagged ${tag}. All posts: blog list  |  All tags: blog tags`,
		muted,
		['blog list', 'blog tags'],
	);
}

/** One page of posts, newest first, optionally only those with `tag`. */
export async function listBlogs(page: number, tag?: string): Promise<ListPage> {
	const posts = tag ? blogs.filter((blog) => blog.tags.includes(tag)) : blogs;
	const slice = paginate(posts, page, listPageSize());
	const viewsById = await fetchBlogViewCounts();

	return {
		lines: [
			heading(tag ? `Blogs · #${tag}` : 'Blogs'),
			...listHeader(tag, posts.length),
			'',
			...slice.items.flatMap((blog) => renderListItem(blog, viewsById.get(blog.numericId))),
			...paginationFooter(slice, tag ? tagCommand(tag) : 'blog list'),
		],
		page: slice.page,
	};
}

/** `Label: value`, wrapping long values onto indented continuation lines. */
function labeledField(prefix: string, value: string, style: Style): string[] {
	const [first = value, ...rest] = wrapText(value, Math.max(16, getWrapWidth() - 8));
	return [`${prefix}${style(first)}`, ...rest.map((line) => `${FIELD_INDENT}${style(line)}`)];
}

function renderBlog(blog: BlogEntry, views: number | null): string[] {
	const sharePath = `/blogs/${blog.slug}`;
	const divider = muted('─'.repeat(Math.min(48, Math.max(16, getWrapWidth()))));
	const viewsLine =
		views === null ? [] : [`${label('Views:')} ${color.yellow(formatViewCount(views))}`];

	return [
		...wrapStyled(`Blog · ${blog.title}`, heading),
		'',
		`${label('ID:')}    ${accent(blog.id)}`,
		...labeledField(`${label('Slug:')}  `, blog.slug, accent),
		`${label('Date:')}  ${color.yellow(blog.date)}`,
		...tagLines(blog, Math.max(16, getWrapWidth() - 8), accent).map(
			(line, index) => `${index === 0 ? `${label('Tags:')}  ` : FIELD_INDENT}${line}`,
		),
		...viewsLine,
		...labeledField(`${label('Share:')} `, sharePath, (text) => link(sharePath, text)),
		...labeledField(`${label('URL:')}   `, blog.link, (text) => link(blog.link, text)),
		'',
		...wrapStyled(blog.description, color.white),
		'',
		divider,
		'',
		...renderMarkdown(blog.content, blog.images),
		'',
		divider,
		'',
		`${muted('New posts:')} ${accent('subscribe <email>')}`,
	];
}

/** Render a post and count the view. */
async function openBlog(blog: BlogEntry): Promise<string[]> {
	return renderBlog(blog, await trackBlogView(blog.numericId));
}

export async function showBlog(id: string): Promise<string[] | null> {
	const blog = findBlog(id);
	return blog ? openBlog(blog) : null;
}

export function showLatestBlog(): Promise<string[]> {
	return openBlog(blogs[0]);
}
