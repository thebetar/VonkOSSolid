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

function renderListItem(blog: BlogEntry, views: number | undefined): string[] {
	const id = blog.id.padStart(2);
	const titleIndent = ' '.repeat(id.length + 2);
	const [firstTitleLine = '', ...moreTitleLines] = wrapText(
		blog.title,
		Math.max(16, getWrapWidth() - titleIndent.length),
	);
	const viewsPart =
		views === undefined ? '' : `  ${color.gray('·')} ${color.yellow(formatViewCount(views))}`;

	return [
		`${color.yellow(id)}  ${strong(firstTitleLine)}`,
		...moreTitleLines.map((line) => `${titleIndent}${strong(line)}`),
		`    ${color.dim(blog.date)}  ${color.blue(blog.slug)}${viewsPart}`,
		...wrapIndented(blog.description, color.white, 4),
		'',
	];
}

export async function listBlogs(page: number): Promise<ListPage> {
	const slice = paginate(blogs, page, listPageSize());
	const viewsById = await fetchBlogViewCounts();

	return {
		lines: [
			heading('Blogs'),
			...wrapStyled(
				'Newest first. Use: blog get <id|slug|latest>  |  blog list page <n|next|prev>',
				muted,
			),
			'',
			...slice.items.flatMap((blog) => renderListItem(blog, viewsById.get(blog.numericId))),
			...paginationFooter(slice, 'blog list'),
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
