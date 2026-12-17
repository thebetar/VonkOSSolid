import { type Cell, color, formatColumns, type Style } from '@/lib/ansi';
import { commandLink } from '@/lib/command-link';
import { append, failInline } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';
import {
	absolutePath,
	displayPath,
	type FsNode,
	type FsPath,
	findNode,
	getCwd,
	resolvePath,
	setCwd,
	sortedChildren,
} from '@/lib/fs';

type RunCommand = (command: string) => Promise<CommandResult>;

const directoryStyle: Style = (text) => color.bold(color.brightBlue(text));

/** Positional arguments; flags such as `-la` are accepted and ignored. */
function operands(args: string[]): string[] {
	return args.filter((arg) => !arg.startsWith('-'));
}

export function pwdCommand(): CommandResult {
	return append([absolutePath(getCwd())]);
}

export function cdCommand(args: string[]): CommandResult {
	const [target = '~'] = operands(args);
	const path = resolvePath(target);

	if (!path) {
		return failInline(`cd: permission denied: ${target}`);
	}

	const node = findNode(path);

	if (!node) {
		return failInline(`cd: no such file or directory: ${target}`);
	}

	if (node.kind !== 'dir') {
		return failInline(`cd: not a directory: ${target}`);
	}

	setCwd(path);
	return { action: 'none' };
}

/** An `ls` entry: directories link to their listing, files to the page they stand for. */
function entryCell(node: FsNode, parent: FsPath): Cell {
	if (node.kind === 'file') {
		return { text: node.name, style: (text) => commandLink(node.command, color.white, text) };
	}

	const listing = `ls ${displayPath([...parent, node.name])}`;
	return { text: `${node.name}/`, style: (text) => commandLink(listing, directoryStyle, text) };
}

export function lsCommand(args: string[]): CommandResult {
	const [target = '.'] = operands(args);
	const path = resolvePath(target);

	if (!path) {
		return failInline(`ls: cannot open directory '${target}': Permission denied`);
	}

	const node = findNode(path);

	if (!node) {
		return failInline(`ls: cannot access '${target}': No such file or directory`);
	}

	if (node.kind === 'file') {
		return append(formatColumns([entryCell(node, path.slice(0, -1))]));
	}

	return append(formatColumns(sortedChildren(node).map((child) => entryCell(child, path))));
}

/** Print a file by running the command it stands for (so `cat` and the command match). */
export async function catCommand(args: string[], run: RunCommand): Promise<CommandResult> {
	const [target] = operands(args);

	if (!target) {
		return failInline('cat: missing file operand', 'Try: ls');
	}

	const path = resolvePath(target);
	const node = path && findNode(path);

	if (!path) {
		return failInline(`cat: ${target}: Permission denied`);
	}

	if (!node) {
		return failInline(`cat: ${target}: No such file or directory`, 'Try: ls');
	}

	if (node.kind === 'dir') {
		return failInline(`cat: ${target}: Is a directory`, `Try: ls ${target}`);
	}

	const result = await run(node.command);
	return { ...result, canonical: result.canonical ?? node.command };
}
