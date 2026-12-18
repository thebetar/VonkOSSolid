import {
	getResumePdfFilename,
	getResumePdfPath,
	type ResumeLocale,
	type ResumeVariant,
	renderResume,
} from '@/data/resume';
import { commandHelpResult, isHelpArg } from '@/lib/commands/help';
import { fail, getSubcommand, ok, stripFlags } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';

const DOWNLOAD_FLAGS = ['--download', '-d'];

/** Length tokens accepted on the command line (and in URLs). */
const VARIANT_TOKENS: Record<string, ResumeVariant> = {
	short: 'compact',
	compact: 'compact',
	long: 'extended',
	extended: 'extended',
};

export type ParsedResumeArgs =
	| { kind: 'help' }
	| { kind: 'default'; download: boolean }
	| { kind: 'variant'; variant: ResumeVariant; locale: ResumeLocale; download: boolean }
	| { kind: 'error'; message: string; hint: string };

export function resumeVariantFromToken(value: string): ResumeVariant | null {
	return Object.hasOwn(VARIANT_TOKENS, value) ? VARIANT_TOKENS[value] : null;
}

/** URL/command spelling of a variant: `short` or `long`. */
export function resumeLengthForUrl(variant: ResumeVariant): 'short' | 'long' {
	return variant === 'compact' ? 'short' : 'long';
}

export function isResumeLocale(value: string): value is ResumeLocale {
	return value === 'en' || value === 'nl';
}

function parseError(message: string, hint: string): ParsedResumeArgs {
	return { kind: 'error', message, hint };
}

export function parseResumeArgs(args: string[]): ParsedResumeArgs {
	const { kept, hasFlag: download } = stripFlags(args, DOWNLOAD_FLAGS);
	const { sub, rest } = getSubcommand(kept, 'help');

	if (isHelpArg(sub)) {
		return { kind: 'help' };
	}

	if (sub !== 'get') {
		return parseError(`Unknown resume command: ${sub}`, 'Try: resume help');
	}

	const [length, locale] = rest.map((part) => part.toLowerCase());

	if (length === undefined || length === 'default') {
		return { kind: 'default', download };
	}

	const variant = resumeVariantFromToken(length);

	if (!variant) {
		return parseError(
			`Unknown resume length: ${length}`,
			'Use: resume get <short|long> <en|nl> [--download|-d]',
		);
	}

	if (!locale) {
		return parseError(`Usage: resume get ${length} <en|nl> [--download|-d]`, 'Try: resume help');
	}

	if (!isResumeLocale(locale)) {
		return parseError(`Unknown locale: ${locale}`, 'Use: <en|nl>');
	}

	return { kind: 'variant', variant, locale, download };
}

function resumeResult(
	variant: ResumeVariant,
	locale: ResumeLocale,
	download: boolean,
): CommandResult {
	const result = ok(renderResume(variant, locale, download));

	if (download) {
		result.download = {
			url: getResumePdfPath(variant, locale),
			filename: getResumePdfFilename(variant, locale),
		};
		result.hideHelpTip = true;
	}

	return result;
}

export function resumeCommand(args: string[]): CommandResult {
	const parsed = parseResumeArgs(args);

	switch (parsed.kind) {
		case 'help':
			return commandHelpResult('resume');
		case 'error':
			return fail(parsed.message, parsed.hint);
		case 'default':
			return resumeResult('extended', 'en', parsed.download);
		case 'variant':
			return resumeResult(parsed.variant, parsed.locale, parsed.download);
	}
}
