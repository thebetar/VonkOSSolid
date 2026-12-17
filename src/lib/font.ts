/** Self-hosted terminal font (see `@font-face` in index.css and public/assets/fonts). */
export const TERMINAL_FONT_NAME = 'IBM Plex Mono';

const FALLBACK_FONTS = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

export const TERMINAL_FONT_FAMILY = `'${TERMINAL_FONT_NAME}', ${FALLBACK_FONTS}`;

/** Start without the font after this long; it is swapped in when it arrives. */
const FONT_LOAD_TIMEOUT_MS = 1500;

/** Faces for `document.fonts`. Bold has the same cell width, so only regular is awaited. */
const REGULAR_FACE = `400 16px '${TERMINAL_FONT_NAME}'`;
const BOLD_FACE = `700 16px '${TERMINAL_FONT_NAME}'`;

/** True once the browser has the terminal font (false outside a browser). */
export function isTerminalFontLoaded(): boolean {
	return typeof document !== 'undefined' && document.fonts.check(REGULAR_FACE);
}

function loadFontFace(face: string): Promise<boolean> {
	return document.fonts.load(face).then(
		(loaded) => loaded.length > 0,
		() => false,
	);
}

/**
 * Wait (at most a short while) for the terminal font, so xterm measures its cells with the
 * right font. Resolves true when it loaded in time. When it did not, `onLateLoad` runs once it
 * does arrive, so the terminal can measure again.
 */
export async function waitForTerminalFont(onLateLoad: () => void): Promise<boolean> {
	void loadFontFace(BOLD_FACE);
	if (isTerminalFontLoaded()) {
		return true;
	}

	const loading = loadFontFace(REGULAR_FACE);
	let timer = 0;
	const timeout = new Promise<'timeout'>((resolve) => {
		timer = window.setTimeout(() => resolve('timeout'), FONT_LOAD_TIMEOUT_MS);
	});

	const outcome = await Promise.race([loading, timeout]);
	window.clearTimeout(timer);

	if (outcome === 'timeout') {
		void loading.then((loaded) => loaded && onLateLoad());
		return false;
	}

	return outcome;
}
