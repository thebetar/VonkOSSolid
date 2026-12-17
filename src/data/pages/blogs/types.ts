export interface BlogEntry {
	id: string;
	numericId: number;
	slug: string;
	title: string;
	description: string;
	date: string;
	/** Topic tags from the main site, e.g. `development` (lowercase). */
	tags: string[];
	link: string;
	/** Image URLs that fill the `[Image: …]` placeholders in `content`, in order. */
	images?: string[];
	/** Full article body as plain text (may include markdown-ish headings/code). */
	content: string;
}
