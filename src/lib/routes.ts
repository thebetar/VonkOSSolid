import { findCommandHelp } from '@/data/command-help';
import { type CatalogEntry, catalogPath, findCatalogEntry } from '@/lib/commands/catalog';
import {
	isResumeLocale,
	parseResumeArgs,
	resumeLengthForUrl,
	resumeVariantFromToken,
} from '@/lib/commands/resume';
import { isPageNavToken, normalizePageToken } from '@/lib/paginate';

/** `/resume/short-en` style slugs. */
const RESUME_SLUG = /^(short|long|compact|extended)-(en|nl)$/;

/** Decode a URL path segment; a malformed escape (`%E0`) is kept as typed instead of throwing. */
function decodeSegment(segment: string): string {
	try {
		return decodeURIComponent(segment);
	} catch {
		return segment;
	}
}

/** Map a URL (path + optional `?cmd=` query) to the command it represents. */
export function pathToCommand(pathname: string, search = ''): string | null {
	const query = search.startsWith('?') ? search.slice(1) : search;
	const cmdParam = new URLSearchParams(query).get('cmd')?.trim();

	if (cmdParam) {
		return cmdParam;
	}

	const [section, id, ...rest] = pathname.split('/').filter(Boolean);
	const entry = section ? findCatalogEntry(section) : undefined;

	if (!entry) {
		return null;
	}

	if (entry.name === 'help') {
		return id ? `help ${decodeSegment(id)}` : 'help';
	}

	if (id === 'help') {
		return `${entry.name} help`;
	}

	if (entry.kind === 'page') {
		return entry.name === 'cookies' && id ? `cookies ${decodeSegment(id)}` : entry.name;
	}

	if (entry.kind === 'collection') {
		return pathToCollectionCommand(entry.name, id, rest);
	}

	switch (entry.name) {
		case 'skills':
			return id ? `skills get ${decodeSegment([id, ...rest].join(' '))}` : 'skills list';
		case 'scripts':
			return pathToScriptsCommand(id, rest);
		case 'resume':
			return pathToResumeCommand(id, rest);
		default:
			// Shell utilities (ls, clear, …) have no URL of their own.
			return null;
	}
}

/** `page/<n|next|prev>` path segments as command arguments (empty when absent). */
function pagePathArgs([segment, token]: string[]): string {
	if (segment !== 'page' || !token) {
		return '';
	}

	return ` page ${isPageNavToken(token) ? normalizePageToken(token) : token}`;
}

/** Blog-only paths: `/blogs/tags`, `/blogs/tag/<tag>[/page/<n>]` and `/blogs/search/<term>`. */
function pathToBlogCommand(id: string, rest: string[]): string | null {
	if (id === 'tags' || (id === 'tag' && !rest[0])) {
		return 'blog tags';
	}

	if (id === 'tag') {
		return `blog list --tag ${decodeSegment(rest[0])}${pagePathArgs(rest.slice(1))}`;
	}

	if (id === 'search') {
		return rest[0] ? `blog search ${decodeSegment(rest[0])}` : 'blog search';
	}

	return null;
}

function pathToCollectionCommand(name: string, id: string | undefined, rest: string[]): string {
	if (!id) {
		return `${name} list`;
	}

	const blogCommand = name === 'blog' ? pathToBlogCommand(id, rest) : null;
	if (blogCommand) {
		return blogCommand;
	}

	if (id === 'page' && rest[0]) {
		return `${name} list${pagePathArgs([id, rest[0]])}`;
	}

	return `${name} get ${decodeSegment(id)}`;
}

function pathToScriptsCommand(id: string | undefined, rest: string[]): string {
	if (id === 'list' || id === 'repl') {
		return `scripts ${id}`;
	}

	if (id === 'run' && rest[0]) {
		return `scripts run ${decodeSegment(rest[0])}`;
	}

	return 'scripts';
}

function pathToResumeCommand(id: string | undefined, rest: string[]): string {
	if (!id) {
		return 'resume help';
	}

	if (id === 'default') {
		return 'resume get default';
	}

	// Either `/resume/short-en` or `/resume/short/en`.
	const slug = RESUME_SLUG.exec(id);
	const [lengthToken, locale = ''] = slug ? [slug[1], slug[2]] : [id, rest[0]];
	const variant = resumeVariantFromToken(lengthToken);

	if (variant && isResumeLocale(locale)) {
		return `resume get ${resumeLengthForUrl(variant)} ${locale}`;
	}

	return 'resume help';
}

/** Build a shareable path for a command when possible. */
export function commandToPath(command: string): string | null {
	const [cmd, sub = '', ...rest] = command.trim().split(/\s+/);
	const entry = findCatalogEntry(cmd);

	if (!entry) {
		return null;
	}

	const action = sub.toLowerCase();

	if (entry.name === 'help') {
		return action
			? `/help/${findCommandHelp(action)?.name ?? encodeURIComponent(action)}`
			: '/help';
	}

	if (action === 'help') {
		return `/help/${entry.name}`;
	}

	if (entry.kind === 'page') {
		const path = `/${catalogPath(entry)}`;
		return entry.name === 'cookies' && action ? `${path}/${encodeURIComponent(action)}` : path;
	}

	if (entry.kind === 'collection') {
		return commandToCollectionPath(entry, action, rest);
	}

	switch (entry.name) {
		case 'skills':
			return commandToSkillsPath(action, rest);
		case 'scripts':
			return commandToScriptsPath(action, rest);
		case 'resume':
			return commandToResumePath(action, rest);
		default:
			return null;
	}
}

function commandToCollectionPath(
	entry: CatalogEntry,
	action: string,
	rest: string[],
): string | null {
	const path = `/${catalogPath(entry)}`;

	if (!action) {
		return `/help/${entry.name}`;
	}

	if (action === 'list') {
		return commandToListPath(path, rest);
	}

	if (action === 'get' && rest[0]) {
		return `${path}/${encodeURIComponent(rest.join(' '))}`;
	}

	if (entry.name === 'blog' && action === 'tags') {
		return `${path}/tags`;
	}

	if (entry.name === 'blog' && action === 'search' && rest[0]) {
		return `${path}/search/${encodeURIComponent(rest.join(' '))}`;
	}

	return null;
}

/** `list [--tag <tag>] [page <n>]` → `/blogs/tag/<tag>/page/<n>`. */
function commandToListPath(path: string, args: string[]): string {
	const tagIndex = args.findIndex((arg) => arg.toLowerCase() === '--tag');
	const tag = tagIndex >= 0 ? args[tagIndex + 1] : undefined;
	const pageArgs = tagIndex >= 0 ? args.filter((_, i) => i < tagIndex || i > tagIndex + 1) : args;
	const tagPart = tag ? `/tag/${encodeURIComponent(tag.toLowerCase())}` : '';
	const pagePart =
		pageArgs[0] === 'page' && pageArgs[1] ? `/page/${normalizePageToken(pageArgs[1])}` : '';
	return `${path}${tagPart}${pagePart}`;
}

function commandToSkillsPath(action: string, rest: string[]): string | null {
	if (!action) {
		return '/help/skills';
	}

	if (action === 'list') {
		return '/skills';
	}

	if (action === 'get' && rest[0]) {
		return `/skills/${encodeURIComponent(rest.join(' '))}`;
	}

	return null;
}

function commandToScriptsPath(action: string, rest: string[]): string {
	if (!action) {
		return '/help/scripts';
	}

	if (action === 'list' || action === 'repl') {
		return `/script/${action}`;
	}

	if (action === 'run' && rest[0]) {
		return `/script/run/${encodeURIComponent(rest[0])}`;
	}

	return '/script';
}

function commandToResumePath(action: string, rest: string[]): string | null {
	if (!action) {
		return '/resume';
	}

	if (action !== 'get') {
		return null;
	}

	const parsed = parseResumeArgs(['get', ...rest]);

	if (parsed.kind === 'default') {
		return '/resume/default';
	}

	if (parsed.kind === 'variant') {
		return `/resume/${resumeLengthForUrl(parsed.variant)}-${parsed.locale}`;
	}

	return null;
}
