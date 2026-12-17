import { color, heading, type Style, wrapStyled } from '@/lib/ansi';
import { imageLine } from '@/lib/terminal-image';

const CODE_FENCE = '```';
const IMAGE_MARKER = '[Image';
const IMAGE_ALT = /^\[Image:\s*([^\]]*)\]/;

const subheading: Style = (text) => color.bold(color.brightCyan(text));
const minorHeading: Style = (text) => color.bold(color.cyan(text));

/** Line prefixes and how the rest of such a line is rendered. */
const PREFIX_RULES: { prefix: string; render: (text: string) => string[] }[] = [
	{ prefix: '# ', render: (text) => wrapStyled(text, heading) },
	{ prefix: '## ', render: (text) => ['', ...wrapStyled(text, subheading), ''] },
	{ prefix: '### ', render: (text) => wrapStyled(text, minorHeading) },
	{ prefix: '#### ', render: (text) => wrapStyled(text, color.bold) },
	{ prefix: 'NOTE: ', render: (text) => wrapStyled(`Note: ${text}`, color.yellow) },
	{ prefix: '- ', render: (text) => wrapStyled(`• ${text}`, color.white) },
];

/** An `[Image: alt]` placeholder: the next image URL (in document order) plus its caption. */
function renderImage(line: string, src: string | undefined): string[] {
	const alt = IMAGE_ALT.exec(line)?.[1]?.trim() || 'image';
	return src ? ['', imageLine(src), color.dim(alt), ''] : [color.dim(`[image missing] ${alt}`)];
}

function renderTextLine(line: string): string[] {
	if (!line) {
		return [''];
	}

	const rule = PREFIX_RULES.find(({ prefix }) => line.startsWith(prefix));
	return rule ? rule.render(line.slice(rule.prefix.length)) : wrapStyled(line, color.white);
}

/**
 * Render the markdown-ish blog format to terminal lines: `#`–`####` headings, `- ` bullets,
 * `NOTE: ` callouts, ``` code fences and `[Image: alt]` placeholders filled from `images`.
 */
export function renderMarkdown(text: string, images: string[] = []): string[] {
	const pendingImages = [...images];
	const lines: string[] = [];
	let inCode = false;

	for (const raw of text.split('\n')) {
		const line = raw.trim();

		if (line.startsWith(CODE_FENCE)) {
			inCode = !inCode;
			lines.push(color.dim(line));
		} else if (inCode) {
			lines.push(...(line ? wrapStyled(line, color.brightWhite) : ['']));
		} else if (line.startsWith(IMAGE_MARKER)) {
			lines.push(...renderImage(line, pendingImages.shift()));
		} else {
			lines.push(...renderTextLine(line));
		}
	}

	return lines;
}
