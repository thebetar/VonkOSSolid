import { isNarrowTerminal } from '@/lib/ansi';
import { openInNewTab } from '@/lib/browser';
import { isMobileViewport } from '@/lib/viewport';

/** Marker prefix for lines that should render as inline terminal images. */
const IMAGE_LINE_PREFIX = '\x1fIMG:';

/** Max pixel width when embedding images (keeps IIP payloads small + readable). */
const MAX_IMAGE_WIDTH = 1040;

/** Display width inside the terminal, as a percentage of its width. */
const DESKTOP_IMAGE_WIDTH_PERCENT = 40;
/** Mobile: leave a margin so the IIP overlay does not eat the full width. */
const MOBILE_IMAGE_WIDTH_PERCENT = 88;
const MIN_IMAGE_WIDTH_PERCENT = 18;

/** Keep images short enough that article text stays on screen. */
const DESKTOP_MAX_HEIGHT_FRACTION = 0.5;
const MOBILE_MAX_HEIGHT_FRACTION = 0.34;
const MIN_IMAGE_ROWS = 4;
const FALLBACK_IMAGE_ROWS = 8;

export interface Size {
	width: number;
	height: number;
}

export interface TerminalViewport extends Size {
	rows: number;
}

export interface ImageDisplaySize {
	widthPercent: number;
	rows: number;
}

export function isMobileLayout(): boolean {
	return isMobileViewport() || isNarrowTerminal();
}

export function imageLine(src: string): string {
	return `${IMAGE_LINE_PREFIX}${src}`;
}

export function isImageLine(line: string): boolean {
	return line.startsWith(IMAGE_LINE_PREFIX);
}

export function imageSrcFromLine(line: string): string {
	return line.slice(IMAGE_LINE_PREFIX.length);
}

/** Fit an image inside the terminal: capped width, and at most a fraction of the height. */
export function imageDisplaySize(image: Size, viewport: TerminalViewport): ImageDisplaySize {
	const mobile = isMobileLayout();
	const maxPercent = mobile ? MOBILE_IMAGE_WIDTH_PERCENT : DESKTOP_IMAGE_WIDTH_PERCENT;
	const maxHeightFraction = mobile ? MOBILE_MAX_HEIGHT_FRACTION : DESKTOP_MAX_HEIGHT_FRACTION;
	const cellHeight = viewport.height / Math.max(1, viewport.rows);

	if (
		image.width < 1 ||
		image.height < 1 ||
		viewport.width < 1 ||
		viewport.height < 1 ||
		cellHeight < 1
	) {
		return { widthPercent: maxPercent, rows: FALLBACK_IMAGE_ROWS };
	}

	const maxHeightPx = viewport.height * maxHeightFraction;
	let widthPx = (maxPercent / 100) * viewport.width;
	let heightPx = widthPx * (image.height / image.width);

	if (heightPx > maxHeightPx) {
		heightPx = maxHeightPx;
		widthPx = heightPx * (image.width / image.height);
	}

	const widthPercent = clamp((widthPx / viewport.width) * 100, MIN_IMAGE_WIDTH_PERCENT, maxPercent);
	const maxRows = Math.max(MIN_IMAGE_ROWS, Math.floor(viewport.rows * maxHeightFraction));
	const rows = clamp(Math.ceil(heightPx / cellHeight), MIN_IMAGE_ROWS, maxRows);

	return { widthPercent, rows };
}

/** Clamp `value` into [min, max]; `min` wins if the range is empty. */
function clamp(value: number, min: number, max: number): number {
	return Math.max(min, Math.min(max, value));
}

function naturalSize(img: HTMLImageElement): Size {
	return {
		width: img.naturalWidth || img.width,
		height: img.naturalHeight || img.height,
	};
}

function loadHtmlImage(url: string): Promise<HTMLImageElement> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		img.decoding = 'async';
		img.onload = () => resolve(img);
		img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
		img.src = url;
	});
}

export async function imageNaturalSize(url: string): Promise<Size> {
	return naturalSize(await loadHtmlImage(url));
}

function bytesToBase64(bytes: Uint8Array): string {
	let binary = '';
	const chunk = 0x8000;
	for (let i = 0; i < bytes.length; i += chunk) {
		binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
	}
	return btoa(binary);
}

/** Rasterize an image to PNG, downscaling it to at most MAX_IMAGE_WIDTH pixels wide. */
async function imageToPngBytes(img: HTMLImageElement): Promise<Uint8Array> {
	let { width, height } = naturalSize(img);

	if (width < 1 || height < 1) {
		throw new Error('Invalid image dimensions');
	}

	if (width > MAX_IMAGE_WIDTH) {
		height = Math.round((height * MAX_IMAGE_WIDTH) / width);
		width = MAX_IMAGE_WIDTH;
	}

	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;

	const ctx = canvas.getContext('2d');
	if (!ctx) {
		throw new Error('Canvas 2D unavailable');
	}

	ctx.drawImage(img, 0, 0, width, height);

	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, 'image/png', 0.92),
	);
	if (!blob) {
		throw new Error('PNG encode failed');
	}

	return new Uint8Array(await blob.arrayBuffer());
}

/**
 * Prepare image payload for iTerm IIP (PNG only).
 * Always rasterize/resize via canvas so WebP/GIF/JPEG work and `size` is exact.
 */
export async function imageUrlToPngBase64(
	url: string,
): Promise<Size & { base64: string; size: number }> {
	const img = await loadHtmlImage(url);
	const bytes = await imageToPngBytes(img);
	return {
		...naturalSize(img),
		base64: bytesToBase64(bytes),
		size: bytes.length,
	};
}

/** iTerm2 Inline Image Protocol sequence for xterm ImageAddon. */
export function buildInlineImageSequence(
	base64: string,
	size: number,
	widthPercent: number,
): string {
	// `size` MUST be the exact decoded byte length — a wrong estimate makes ImageAddon
	// abort the sequence silently (often only some images in a post appear).
	return `\x1b]1337;File=inline=1;width=${widthPercent}%;preserveAspectRatio=1;size=${size}:${base64}\x07`;
}

/** Fill an xterm decoration element with a clickable image (once per element). */
export function mountInlineImage(element: HTMLElement, src: string): void {
	if (element.dataset.blogImage === '1') {
		return;
	}

	element.dataset.blogImage = '1';
	element.classList.add('terminal-inline-image');

	const img = document.createElement('img');
	img.src = src;
	img.alt = '';
	img.draggable = false;
	img.addEventListener('click', (event) => {
		event.preventDefault();
		event.stopPropagation();
		openInNewTab(src);
	});
	element.appendChild(img);
}
