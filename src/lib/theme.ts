import type { ITheme } from '@xterm/xterm';
import { readStorage, writeStorage } from '@/lib/storage';

/**
 * Colour themes and the CRT effect. The terminal palette is applied by the session (it
 * listens with `onThemeChange`); the page itself gets `data-theme` / `data-crt` on <html>,
 * CSS variables for the overlays and a matching `<meta name="theme-color">`.
 */

export const THEME_NAMES = ['green', 'amber', 'white', 'modern'] as const;

export type ThemeName = (typeof THEME_NAMES)[number];

export const DEFAULT_THEME: ThemeName = 'green';

export interface ThemeDefinition {
	name: ThemeName;
	description: string;
	terminal: ITheme;
	/** Text glow colour for the CRT effect. */
	glow: string;
	/** Monochrome phosphor themes show the CRT effect unless it is switched off. */
	crtByDefault: boolean;
}

type CrtSetting = 'on' | 'off';

const THEME_KEY = 'vonkos-theme';
const CRT_KEY = 'vonkos-crt';

/** Lightness of the screen behind the text: near black, tinted with the phosphor's hue. */
const SCREEN_LIGHTNESS = 4;

/**
 * Brightness (0 dimmest – 1 brightest) of each ANSI colour in a phosphor theme, so the
 * styles keep their order of importance: muted text is dim, body text in between, and
 * headings, highlights and bold titles are the brightest.
 */
const PHOSPHOR_INTENSITY = {
	brightBlack: 0, // muted
	blue: 0.2,
	green: 0.35,
	white: 0.4, // body text
	magenta: 0.45,
	cyan: 0.5, // labels
	brightBlue: 0.5,
	yellow: 0.55, // commands
	red: 0.6, // errors
	brightMagenta: 0.65,
	brightGreen: 0.7, // headings
	brightCyan: 0.75, // accents
	brightRed: 0.8,
	brightYellow: 0.9, // search highlights
	brightWhite: 1, // titles
} as const;

const CURSOR_INTENSITY = 0.8;

interface Phosphor {
	hue: number;
	saturation: number;
	/** Lightness of the dimmest and the brightest text. */
	lightness: [number, number];
}

/** The palette from before the themes existed. */
const MODERN_PALETTE: ITheme = {
	background: '#0b0f14',
	foreground: '#d6e3f0',
	cursor: '#7ee787',
	cursorAccent: '#0b0f14',
	selectionBackground: '#264f7844',
	black: '#0b0f14',
	red: '#ff7b72',
	green: '#7ee787',
	yellow: '#e3b341',
	blue: '#79c0ff',
	magenta: '#d2a8ff',
	cyan: '#56d4dd',
	white: '#d6e3f0',
	brightBlack: '#8b949e',
	brightRed: '#ffa198',
	brightGreen: '#56d364',
	brightYellow: '#e3b341',
	brightBlue: '#79c0ff',
	brightMagenta: '#d2a8ff',
	brightCyan: '#56d4dd',
	brightWhite: '#ffffff',
};

function toHexByte(value: number): string {
	return Math.round(value * 255)
		.toString(16)
		.padStart(2, '0');
}

/** `hsl()` as `#rrggbb` (xterm needs hex or rgb colours); `alpha` (0–1) adds `aa`. */
export function hslToHex(
	hue: number,
	saturation: number,
	lightness: number,
	alpha?: number,
): string {
	const s = saturation / 100;
	const l = lightness / 100;
	const k = (n: number) => (n + hue / 30) % 12;
	const a = s * Math.min(l, 1 - l);
	const channel = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
	const rgb = `#${toHexByte(channel(0))}${toHexByte(channel(8))}${toHexByte(channel(4))}`;
	return alpha === undefined ? rgb : `${rgb}${toHexByte(alpha)}`;
}

/** Every ANSI colour as a shade of one phosphor, on a near-black screen tinted the same hue. */
function phosphorPalette({ hue, saturation, lightness: [dimmest, brightest] }: Phosphor): ITheme {
	const shade = (intensity: number) =>
		hslToHex(hue, saturation, dimmest + (brightest - dimmest) * intensity);
	const ansi = Object.fromEntries(
		Object.entries(PHOSPHOR_INTENSITY).map(([name, intensity]) => [name, shade(intensity)]),
	);
	const background = hslToHex(hue, saturation * 0.45, SCREEN_LIGHTNESS);

	return {
		...ansi,
		background,
		black: background,
		foreground: shade(PHOSPHOR_INTENSITY.white),
		cursor: shade(CURSOR_INTENSITY),
		cursorAccent: background,
		selectionBackground: hslToHex(hue, saturation, 50, 0.35),
	};
}

function phosphorTheme(name: ThemeName, description: string, phosphor: Phosphor) {
	return {
		name,
		description,
		terminal: phosphorPalette(phosphor),
		glow: hslToHex(phosphor.hue, phosphor.saturation, 55, 0.55),
		crtByDefault: true,
	} satisfies ThemeDefinition;
}

export const THEMES: Record<ThemeName, ThemeDefinition> = {
	green: phosphorTheme('green', 'Green phosphor (P1), the default', {
		hue: 128,
		saturation: 100,
		lightness: [28, 74],
	}),
	amber: phosphorTheme('amber', 'Amber phosphor (P3)', {
		hue: 38,
		saturation: 100,
		lightness: [28, 74],
	}),
	white: phosphorTheme('white', 'White phosphor (P4)', {
		hue: 205,
		saturation: 18,
		lightness: [45, 96],
	}),
	modern: {
		name: 'modern',
		description: 'Modern dark colours, no CRT effect',
		terminal: MODERN_PALETTE,
		glow: '#79c0ff55',
		crtByDefault: false,
	},
};

type ThemeListener = (theme: ThemeDefinition) => void;

const listeners = new Set<ThemeListener>();

export function isThemeName(value: string): value is ThemeName {
	return (THEME_NAMES as readonly string[]).includes(value);
}

export function getThemeName(): ThemeName {
	const stored = readStorage(THEME_KEY);
	return stored && isThemeName(stored) ? stored : DEFAULT_THEME;
}

export function getTheme(): ThemeDefinition {
	return THEMES[getThemeName()];
}

function crtSetting(): CrtSetting | null {
	const stored = readStorage(CRT_KEY);
	return stored === 'on' || stored === 'off' ? stored : null;
}

/** CRT effect: the stored `crt on|off` choice, or the theme's default when there is none. */
export function isCrtEnabled(): boolean {
	const setting = crtSetting();
	return setting === null ? getTheme().crtByDefault : setting === 'on';
}

/** Mirror the theme on the page: attributes and variables for the CSS, browser chrome colour. */
export function applyThemeToDocument(theme: ThemeDefinition = getTheme()): void {
	if (typeof document === 'undefined') {
		return;
	}

	const root = document.documentElement;
	const background = theme.terminal.background ?? MODERN_PALETTE.background ?? '';
	const foreground = theme.terminal.foreground ?? MODERN_PALETTE.foreground ?? '';
	root.dataset.theme = theme.name;
	root.dataset.crt = isCrtEnabled() ? 'on' : 'off';
	root.style.setProperty('--terminal-bg', background);
	root.style.setProperty('--terminal-fg', foreground);
	root.style.setProperty('--crt-glow', theme.glow);
	document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
}

function notify(): void {
	const theme = getTheme();
	applyThemeToDocument(theme);
	for (const listener of listeners) {
		listener(theme);
	}
}

export function setTheme(name: ThemeName): void {
	writeStorage(THEME_KEY, name);
	notify();
}

export function setCrtEnabled(enabled: boolean): void {
	writeStorage(CRT_KEY, enabled ? 'on' : 'off');
	notify();
}

/** Call `listener` whenever the theme or the CRT setting changes. Returns an unsubscribe. */
export function onThemeChange(listener: ThemeListener): () => void {
	listeners.add(listener);
	return () => listeners.delete(listener);
}
