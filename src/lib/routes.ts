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
		return id ? `help ${decodeURIComponent(id)}` : 'help';
	}

	if (id === 'help') {
		return `${entry.name} help`;
	}

	if (entry.kind === 'page') {
		return entry.name === 'cookies' && id ? `cookies ${decodeURIComponent(id)}` : entry.name;
	}

	if (entry.kind === 'collection') {
		return pathToCollectionCommand(entry.name, id, rest);
	}

	switch (entry.name) {
		case 'skills':
			return id ? `skills get ${decodeURIComponent([id, ...rest].join(' '))}` : 'skills list';
		case 'scripts':
			return pathToScriptsCommand(id, rest);
		case 'resume':
			return pathToResumeCommand(id, rest);
	}
}

function pathToCollectionCommand(name: string, id: string | undefined, rest: string[]): string {
	if (!id) {
		return `${name} list`;
	}

	if (id === 'page' && rest[0]) {
		const token = isPageNavToken(rest[0]) ? normalizePageToken(rest[0]) : rest[0];
		return `${name} list page ${token}`;
	}

	return `${name} get ${decodeURIComponent(id)}`;
}

function pathToScriptsCommand(id: string | undefined, rest: string[]): string {
	if (id === 'list' || id === 'repl') {
		return `scripts ${id}`;
	}

	if (id === 'run' && rest[0]) {
		return `scripts run ${decodeURIComponent(rest[0])}`;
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
		return rest[0] === 'page' && rest[1] ? `${path}/page/${normalizePageToken(rest[1])}` : path;
	}

	if (action === 'get' && rest[0]) {
		return `${path}/${encodeURIComponent(rest.join(' '))}`;
	}

	return null;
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
