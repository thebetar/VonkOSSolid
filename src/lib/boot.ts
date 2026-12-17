import { blogs } from '@/data/pages/blogs';
import { education } from '@/data/pages/education';
import { experience } from '@/data/pages/experience';
import { projects } from '@/data/pages/projects';
import { skills } from '@/data/pages/skills';
import { color, muted } from '@/lib/ansi';
import { readStorage, writeStorage } from '@/lib/storage';

/** The boot screen plays once per browser session (tab), and again on `reboot`. */
const BOOTED_KEY = 'vonkos-booted';

const MEMORY_KB = 65_536;
const MEMORY_STEPS = 12;
const MEMORY_STEP_MS = 45;
const LINE_MS = 110;
const PAUSE_MS = 250;

export interface BootOutput {
	write(data: string): Promise<void>;
	writeln(line?: string): Promise<void>;
}

/** Resolve after `ms`, or straight away once `signal` aborts. */
function wait(ms: number, signal: AbortSignal): Promise<void> {
	return new Promise((resolve) => {
		if (signal.aborted) {
			resolve();
			return;
		}

		const timer = window.setTimeout(done, ms);
		signal.addEventListener('abort', done, { once: true });

		function done(): void {
			window.clearTimeout(timer);
			signal.removeEventListener('abort', done);
			resolve();
		}
	});
}

function prefersReducedMotion(): boolean {
	return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Play the boot screen on the first visit of this session, unless motion is reduced. */
export function shouldPlayBoot(): boolean {
	return readStorage(BOOTED_KEY, 'session') === null && !prefersReducedMotion();
}

export function markBooted(): void {
	writeStorage(BOOTED_KEY, '1', 'session');
}

/** `reboot` replays the boot screen, except for visitors who prefer reduced motion. */
export function canReplayBoot(): boolean {
	return !prefersReducedMotion();
}

function ok(text: string): string {
	return `${muted('[')} ${color.brightGreen('OK')} ${muted(']')} ${color.white(text)}`;
}

function moduleLines(): string[] {
	return [
		ok(`Loading module blogs (${blogs.length} posts)`),
		ok(`Loading module projects (${projects.length} projects)`),
		ok(`Loading module experience (${experience.length} jobs)`),
		ok(`Loading module education (${education.length} entries)`),
		ok(`Loading module skills (${skills.length} skills)`),
		ok('Mounting /home/guest'),
		ok('Starting vsh 1.0 (VonkShell)'),
	];
}

function memoryLine(kb: number): string {
	return `\r${color.white('Memory test:')} ${color.brightWhite(`${kb} KB`)}`;
}

async function countMemory(out: BootOutput, signal: AbortSignal): Promise<void> {
	for (let step = 1; step <= MEMORY_STEPS && !signal.aborted; step += 1) {
		await out.write(memoryLine(Math.round((MEMORY_KB * step) / MEMORY_STEPS)));
		await wait(MEMORY_STEP_MS, signal);
	}
	await out.writeln(` ${color.brightGreen('OK')}`);
}

/**
 * Write the VonkBIOS boot screen line by line (about 1.8 s). Stops early when `signal`
 * aborts (a key press or tap skips it); the caller clears the screen afterwards.
 */
export async function playBoot(out: BootOutput, signal: AbortSignal): Promise<void> {
	await out.writeln(color.bold(color.brightWhite('VonkBIOS v2.6')));
	await out.writeln(muted('(C) 2017-2026 Vonk Programming'));
	await out.writeln(muted('Press any key or tap to skip.'));
	await out.writeln();
	await wait(PAUSE_MS, signal);

	await countMemory(out, signal);
	await out.writeln();

	for (const line of moduleLines()) {
		if (signal.aborted) {
			return;
		}
		await out.writeln(line);
		await wait(LINE_MS, signal);
	}

	await out.writeln();
	await out.writeln(color.bold(color.brightGreen('Starting VonkOS…')));
	await wait(PAUSE_MS, signal);
}
