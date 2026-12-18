import { getScriptsPrompt } from '@/data/os';
import { color, error, heading, muted } from '@/lib/ansi';
import { commandHelpResult } from '@/lib/commands/help';
import { append, fail, ok } from '@/lib/commands/helpers';
import { runSubcommands } from '@/lib/commands/subcommands';
import type { CommandResult } from '@/lib/commands/types';

const EXIT_COMMANDS = new Set(['.exit', 'exit']);

interface ReplState {
	lines: string[];
	/** Named script being edited; its source is saved after every successful line. */
	name: string | null;
}

interface EvalOutcome {
	logs: string[];
	result?: unknown;
	error?: string;
}

/** Named scripts live for the browser session only. */
const namedScripts = new Map<string, string>();

let repl: ReplState | null = null;

/** Names of the scripts created this session (for Tab completion). */
export function scriptNames(): string[] {
	return [...namedScripts.keys()];
}

export function isScriptsReplActive(): boolean {
	return repl !== null;
}

export function exitScriptsRepl(): void {
	repl = null;
}

function formatValue(value: unknown): string {
	if (value === undefined) {
		return 'undefined';
	}

	if (typeof value === 'string') {
		return JSON.stringify(value);
	}

	if (typeof value === 'function') {
		return '[Function]';
	}

	try {
		return JSON.stringify(value) ?? String(value);
	} catch {
		return String(value);
	}
}

function formatLogArgs(args: unknown[]): string {
	return args.map((arg) => (typeof arg === 'string' ? arg : formatValue(arg))).join(' ');
}

function replBanner(name: string | null, loaded: string[]): string[] {
	return [
		heading('Scripts'),
		'',
		muted('Leave with .exit or Ctrl+C'),
		...(name ? [muted(`Script: ${name}`)] : []),
		...(loaded.length > 0
			? ['', muted('Loaded:'), ...loaded.map((line) => muted(`  ${line}`))]
			: []),
		'',
	];
}

function startRepl(name: string | null, initial: string[]): CommandResult {
	repl = { name, lines: [...initial] };
	return { ...ok(replBanner(name, initial), 'bottom'), hideHelpTip: true };
}

/**
 * Re-eval prior lines without capturing their logs, then eval the next line
 * with console.log captured. Direct eval can flip `__vonkReplCaptureLogs`.
 *
 * Note: the evaluated code shares this function's scope, so keep local names stable.
 */
function runReplEval(prior: string, next: string): EvalOutcome {
	const logs: string[] = [];
	const nativeLog = console.log;
	// biome-ignore lint/style/useConst: reassigned by the eval'd source below.
	let __vonkReplCaptureLogs = prior.length === 0;

	console.log = (...args: unknown[]) => {
		nativeLog.apply(console, args);

		if (__vonkReplCaptureLogs) {
			logs.push(formatLogArgs(args));
		}
	};

	try {
		let source = next;

		if (prior) {
			source = `${prior}\n;__vonkReplCaptureLogs = true;\n${next}`;
		}

		// biome-ignore lint/security/noGlobalEval: this is an intentional JavaScript REPL.
		const result = eval(source);

		return { result, logs };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		return { logs, error: message };
	} finally {
		console.log = nativeLog;
	}
}

function evalOutputLines({ logs, result, error: evalError }: EvalOutcome): string[] {
	const logLines = logs.map((entry) => color.white(entry));
	const last = evalError ? error(evalError) : color.white(formatValue(result));
	return [...logLines, last];
}

/** Evaluate one line typed into the active REPL. */
export function evalScriptsLine(line: string): CommandResult {
	if (!repl) {
		return fail('Scripts is not active');
	}

	const trimmed = line.trim();

	if (EXIT_COMMANDS.has(trimmed)) {
		exitScriptsRepl();
		return commandHelpResult('scripts');
	}

	if (!trimmed) {
		return append([]);
	}

	const outcome = runReplEval(repl.lines.join('\n'), line);

	// Lines that throw are dropped so they are not replayed with the next line.
	if (!outcome.error) {
		repl.lines.push(line);

		if (repl.name) {
			namedScripts.set(repl.name, repl.lines.join('\n'));
		}
	}

	return append(evalOutputLines(outcome));
}

export function scriptsCommand(args: string[]): Promise<CommandResult> {
	return runSubcommands('scripts', args, {
		repl: () => startRepl(null, []),
		list: () => listScripts(),
		create: (rest) => createScript(rest[0]),
		update: (rest) => updateScript(rest[0]),
		delete: (rest) => deleteScript(rest[0]),
		run: (rest) => runScript(rest[0]),
	});
}

function listScripts(): CommandResult {
	if (namedScripts.size === 0) {
		return ok([
			heading('Scripts'),
			'',
			muted('No named scripts yet.'),
			muted('Create one: scripts create <name>'),
		]);
	}

	const lines = [heading('Scripts'), ''];

	for (const [name, code] of namedScripts) {
		const sourceLines = code ? code.split('\n').map((line) => `  ${line}`) : ['  (empty)'];
		lines.push(color.yellow(name), ...sourceLines.map((line) => muted(line)), '');
	}

	lines.push(muted('Run one: scripts run <name>'));

	return ok(lines);
}

type ScriptLookup = { name: string; code: string } | { error: CommandResult };

/** Find a named script for `scripts <action> <name>`, or explain why it cannot be used. */
function lookupScript(action: string, name: string | undefined): ScriptLookup {
	if (!name) {
		return { error: fail(`Usage: scripts ${action} <name>`) };
	}

	const code = namedScripts.get(name);
	if (code === undefined) {
		return { error: fail(`Script not found: ${name}`, 'Try: scripts list') };
	}

	return { name, code };
}

function createScript(name: string | undefined): CommandResult {
	if (!name) {
		return fail('Usage: scripts create <name>');
	}

	if (namedScripts.has(name)) {
		return fail(`Script already exists: ${name}`, 'Use: scripts update <name>');
	}

	namedScripts.set(name, '');
	return startRepl(name, []);
}

function updateScript(name: string | undefined): CommandResult {
	const script = lookupScript('update', name);
	if ('error' in script) {
		return script.error;
	}

	return startRepl(script.name, script.code ? script.code.split('\n') : []);
}

function deleteScript(name: string | undefined): CommandResult {
	const script = lookupScript('delete', name);
	if ('error' in script) {
		return script.error;
	}

	namedScripts.delete(script.name);
	return ok([`Deleted script: ${script.name}`]);
}

function runScript(name: string | undefined): CommandResult {
	const script = lookupScript('run', name);
	if ('error' in script) {
		return script.error;
	}

	const out = [heading('Scripts'), '', muted(`Running: ${script.name}`), ''];
	const executed: string[] = [];

	for (const sourceLine of script.code.split('\n')) {
		if (!sourceLine.trim()) {
			continue;
		}

		out.push(`${getScriptsPrompt()}${sourceLine}`);

		const outcome = runReplEval(executed.join('\n'), sourceLine);
		out.push(...evalOutputLines(outcome));

		if (outcome.error) {
			return ok(out, 'bottom');
		}

		executed.push(sourceLine);
	}

	if (executed.length === 0) {
		out.push(muted('(empty)'));
	}

	out.push('');
	return ok(out, 'bottom');
}
