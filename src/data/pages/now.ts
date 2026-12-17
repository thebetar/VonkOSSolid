import { color, heading, label, link, strong, wrapIndented, wrapStyled } from '@/lib/ansi';

export interface NowItem {
	title: string;
	description: string;
	/** External URL or a site path such as `/blogs/<slug>` (site paths run the matching command). */
	link: string;
	linkLabel: string;
}

/** When the list below last changed; also the `/now` lastmod in the sitemap. */
export const nowUpdated = '2026-12-15';

export const nowItems: NowItem[] = [
	{
		title: 'Hive MCP Demo',
		description:
			'I am building a small demo of how an AI agent can use a federated GraphQL API through the Model Context Protocol (MCP): a web shop with products, reviews and orders subgraphs behind Hive Gateway.',
		link: 'https://github.com/thebetar/hive-mcp-demo',
		linkLabel: 'View the code on GitHub',
	},
	{
		title: 'A Christmas show on an Arduino',
		description:
			'My yearly Christmas project with microcontrollers: a show on an Arduino Uno with LEDs, beepers and a small screen, built together with Claude.',
		link: '/blogs/christmas-show-2026',
		linkLabel: 'Read the blog about it',
	},
	{
		title: 'Turms Word Transcoder',
		description:
			'A small word encoder and decoder in Go, to understand how word embeddings like Word2Vec work.',
		link: 'https://github.com/thebetar/turms-word-transcoder',
		linkLabel: 'View the code on GitHub',
	},
	{
		title: 'This website',
		description:
			'Adding a search and tag filter to the blog, related posts, an RSS feed and pre-rendered pages for search engines and link previews.',
		link: '/projects',
		linkLabel: 'See my other projects',
	},
	{
		title: 'Writing',
		description:
			'Writing blogs about the things I build and learn, lately about AI agents and MCP.',
		link: '/blogs',
		linkLabel: 'Read the blogs',
	},
];

function renderNowItem(item: NowItem): string[] {
	return [
		...wrapStyled(item.title, strong),
		...wrapIndented(item.description, color.white),
		`  ${link(item.link, `→ ${item.linkLabel}`)}`,
		'',
	];
}

export function showNow(): string[] {
	return [
		heading('Now'),
		...wrapStyled('What I am working on at the moment.', color.white),
		`${label('Updated:')} ${color.yellow(nowUpdated)}`,
		'',
		...nowItems.flatMap(renderNowItem),
	];
}
