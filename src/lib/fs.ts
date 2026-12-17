import { blogs } from '@/data/pages/blogs';
import { education } from '@/data/pages/education';
import { experience } from '@/data/pages/experience';
import { projects } from '@/data/pages/projects';
import { skillCategoryTokens } from '@/data/pages/skills';

/**
 * A read-only, made-up file tree for `ls`, `cd` and `cat`. Every file stands for an existing
 * command (`~/blogs/<slug>.md` is `blog get <slug>`), so `cat` shows the same page.
 */

export interface FsFile {
	kind: 'file';
	name: string;
	/** Command that prints this file. */
	command: string;
}

export interface FsDir {
	kind: 'dir';
	name: string;
	children: FsNode[];
}

export type FsNode = FsFile | FsDir;

/** Path segments below the home directory; `[]` is `~`. */
export type FsPath = string[];

export const HOME_PATH = '/home/guest';

const RESUME_FILES = ['short-en', 'short-nl', 'long-en', 'long-nl'];

function file(name: string, command: string): FsFile {
	return { kind: 'file', name, command };
}

function dir(name: string, children: FsNode[]): FsDir {
	return { kind: 'dir', name, children };
}

function buildHome(): FsDir {
	return dir('~', [
		file('about.txt', 'about'),
		dir(
			'blogs',
			blogs.map((blog) => file(`${blog.slug}.md`, `blog get ${blog.slug}`)),
		),
		file('contact.txt', 'contact'),
		dir(
			'education',
			education.map((entry) => file(`${entry.id}.md`, `education get ${entry.id}`)),
		),
		dir(
			'experience',
			experience.map((entry) => file(`${entry.id}.md`, `experience get ${entry.id}`)),
		),
		file('now.txt', 'now'),
		dir(
			'projects',
			projects.map((project) => file(`${project.id}.md`, `projects get ${project.id}`)),
		),
		dir(
			'resume',
			RESUME_FILES.map((name) => file(`${name}.txt`, `resume get ${name.replace('-', ' ')}`)),
		),
		dir(
			'skills',
			skillCategoryTokens().map((token) => file(`${token}.txt`, `skills get ${token}`)),
		),
	]);
}

let home: FsDir | null = null;
let cwd: FsPath = [];

function homeDir(): FsDir {
	home ??= buildHome();
	return home;
}

export function getCwd(): FsPath {
	return cwd;
}

export function setCwd(path: FsPath): void {
	cwd = path;
}

/** `~` for the home directory, `~/blogs` below it. */
export function displayPath(path: FsPath): string {
	return ['~', ...path].join('/');
}

export function absolutePath(path: FsPath): string {
	return [HOME_PATH, ...path].join('/');
}

/**
 * Resolve `input` against the working directory. Supports `~`, `.`, `..` and paths under
 * /home/guest; returns null for absolute paths outside the home directory.
 */
export function resolvePath(input: string): FsPath | null {
	let base = cwd;
	let rest = input;

	if (input === '~' || input.startsWith('~/')) {
		base = [];
		rest = input.slice(1);
	} else if (input === HOME_PATH || input.startsWith(`${HOME_PATH}/`)) {
		base = [];
		rest = input.slice(HOME_PATH.length);
	} else if (input.startsWith('/')) {
		return null;
	}

	const path = [...base];
	for (const segment of rest.split('/')) {
		if (segment === '..') {
			// `..` stops at the home directory: guests cannot leave it.
			path.pop();
		} else if (segment !== '' && segment !== '.') {
			path.push(segment);
		}
	}
	return path;
}

/** The node at `path`, or undefined when it does not exist. */
export function findNode(path: FsPath): FsNode | undefined {
	let node: FsNode = homeDir();

	for (const segment of path) {
		if (node.kind !== 'dir') {
			return undefined;
		}

		const child: FsNode | undefined = node.children.find((entry) => entry.name === segment);
		if (!child) {
			return undefined;
		}
		node = child;
	}

	return node;
}

/** Children of a directory, sorted by name like `ls`. */
export function sortedChildren(directory: FsDir): FsNode[] {
	return [...directory.children].sort((a, b) => a.name.localeCompare(b.name));
}
