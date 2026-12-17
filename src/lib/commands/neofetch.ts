import { os } from '@/data/os';
import { blogs } from '@/data/pages/blogs';
import { contact } from '@/data/pages/contact';
import { experience } from '@/data/pages/experience';
import { projects } from '@/data/pages/projects';
import { skills } from '@/data/pages/skills';
import { SkillType } from '@/data/pages/skills.type';
import { color, colorSwatches, getWrapWidth, label, muted, visibleLength } from '@/lib/ansi';
import { ok } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';
import { isTerminalFontLoaded, TERMINAL_FONT_NAME } from '@/lib/font';
import { getTerminalSize } from '@/lib/terminal-size';
import { getThemeName, isCrtEnabled } from '@/lib/theme';

/** A spark ("vonk" in Dutch), in plain ASCII so every font draws it the same. */
const LOGO = [
	'     ______',
	'    /     /',
	'   /     /',
	'  /     /____',
	" /____     ,'",
	"     /   ,'",
	"    /  ,'",
	"   / ,'",
	"  /,'",
	" '",
];

const LOGO_WIDTH = Math.max(...LOGO.map((line) => line.length));
const LOGO_GAP = 3;

function plural(count: number, unit: string): string {
	return `${count} ${unit}${count === 1 ? '' : 's'}`;
}

/** Time since the first job, e.g. `9 years, 6 months`. */
function uptime(now: Date): string {
	const [year, month] = experience
		.map((entry) => entry.sortDate)
		.sort()[0]
		.split('-')
		.map(Number);
	const months = now.getFullYear() * 12 + now.getMonth() + 1 - (year * 12 + month);
	return `${plural(Math.floor(months / 12), 'year')}, ${plural(months % 12, 'month')}`;
}

function topLanguages(): string {
	return skills
		.filter((skill) => skill.featured && skill.type === SkillType.PROGRAMMING_LANGUAGE)
		.sort((a, b) => b.level - a.level || b.years - a.years)
		.map((skill) => skill.title)
		.join(', ');
}

function infoLines(): string[] {
	const { cols, rows } = getTerminalSize();
	const title = `${os.promptUser}@${os.osName}`;
	const fields: [string, string][] = [
		['OS', `${os.osName} 2.6 (web)`],
		['Host', contact.website.replace('https://', '')],
		['Kernel', 'xterm.js 6'],
		['Shell', 'vsh 1.0 (VonkShell)'],
		['Uptime', uptime(new Date())],
		['Packages', `${blogs.length} blogs, ${projects.length} projects`],
		['Languages', topLanguages()],
		['Resolution', `${cols}x${rows}`],
		['Theme', `${getThemeName()}${isCrtEnabled() ? ' (CRT)' : ''}`],
		['Font', isTerminalFontLoaded() ? TERMINAL_FONT_NAME : 'system monospace'],
	];

	return [
		color.bold(color.brightGreen(title)),
		muted('-'.repeat(title.length)),
		...fields.map(([name, value]) => `${label(`${name}:`)} ${color.white(value)}`),
		'',
		...colorSwatches(),
	];
}

function logoLines(): string[] {
	return LOGO.map((line) => color.bold(color.brightGreen(line.padEnd(LOGO_WIDTH))));
}

/** Logo next to the info, or stacked above it when the terminal is too narrow. */
export function neofetchCommand(): CommandResult {
	const info = infoLines();
	const logo = logoLines();
	const infoWidth = Math.max(...info.map(visibleLength));

	if (LOGO_WIDTH + LOGO_GAP + infoWidth > getWrapWidth()) {
		return ok([...logo, '', ...info], 'bottom');
	}

	const gap = ' '.repeat(LOGO_GAP);
	const blankLogo = ' '.repeat(LOGO_WIDTH);
	const rows = Math.max(logo.length, info.length);

	return ok(
		Array.from({ length: rows }, (_, i) =>
			`${logo[i] ?? blankLogo}${gap}${info[i] ?? ''}`.trimEnd(),
		),
		'bottom',
	);
}
