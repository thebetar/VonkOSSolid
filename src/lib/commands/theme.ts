import { color, muted } from '@/lib/ansi';
import { commandLink, linkCommands } from '@/lib/command-link';
import { append, failInline } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';
import {
	getThemeName,
	isCrtEnabled,
	isThemeName,
	setCrtEnabled,
	setTheme,
	THEME_NAMES,
	THEMES,
} from '@/lib/theme';

const NAME_WIDTH = Math.max(...THEME_NAMES.map((name) => name.length));

function crtStatus(): string {
	return isCrtEnabled() ? color.brightGreen('on') : color.yellow('off');
}

function themeRow(name: (typeof THEME_NAMES)[number]): string {
	const current = name === getThemeName();
	const marker = current ? color.brightGreen('*') : ' ';
	const padding = ' '.repeat(NAME_WIDTH - name.length);
	return `  ${marker} ${commandLink(`theme ${name}`, color.yellow, name)}${padding}  ${color.white(THEMES[name].description)}`;
}

function themeOverview(): CommandResult {
	return append([
		`${color.white('Theme:')} ${color.brightWhite(getThemeName())}  ${muted('CRT effect:')} ${crtStatus()}`,
		...THEME_NAMES.map(themeRow),
		linkCommands('Change it: theme <name>  |  crt on  |  crt off', ['crt on', 'crt off'], muted),
	]);
}

/** `theme` lists the themes; `theme <name>` switches (saved in this browser). */
export function themeCommand(args: string[]): CommandResult {
	const name = args[0]?.toLowerCase();
	if (!name) {
		return themeOverview();
	}

	if (!isThemeName(name)) {
		return failInline(`theme: unknown theme: ${args[0]}`, 'Try: theme');
	}

	setTheme(name);
	return append([`${color.white('Theme set to')} ${color.brightWhite(name)}${muted('.')}`]);
}

/** `crt on|off` toggles scanlines, glow and flicker; `crt` shows the setting. */
export function crtCommand(args: string[]): CommandResult {
	const setting = args[0]?.toLowerCase();
	if (setting === 'on' || setting === 'off') {
		setCrtEnabled(setting === 'on');
	} else if (setting !== undefined) {
		return failInline(`crt: unknown setting: ${args[0]}`, 'Try: help crt');
	}

	return append([`${color.white('CRT effect:')} ${crtStatus()}`]);
}
