import { color, heading, muted, wrapStyled } from '@/lib/ansi';
import { linkCommands } from '@/lib/command-link';
import { readStorage, writeStorage } from '@/lib/storage';

const COOKIE_STORAGE_KEY = 'cookie-accept';
const SPARK_TRACKER_ID = 'spark-tracker';
const SPARK_TRACKER_URL =
	'https://cdn.jsdelivr.net/gh/thebetar/SparkTracker@master/dist/spark-tracker.min.js';

const ACCEPT_ANSWERS = new Set(['y', 'yes', 'accept']);
const DECLINE_ANSWERS = new Set(['n', 'no', 'deny', 'decline']);

export type CookieChoice = 'accept' | 'decline';

export function getCookieChoice(): CookieChoice | null {
	const value = readStorage(COOKIE_STORAGE_KEY);
	return value === 'accept' || value === 'decline' ? value : null;
}

/** Interpret a typed answer (`y`, `no`, `accept`, …); null when it is neither. */
export function parseCookieChoice(value: string): CookieChoice | null {
	const answer = value.trim().toLowerCase();

	if (ACCEPT_ANSWERS.has(answer)) {
		return 'accept';
	}

	if (DECLINE_ANSWERS.has(answer)) {
		return 'decline';
	}

	return null;
}

/** Boot prompt: Enter or anything unknown declines. */
export function parseCookieAnswer(line: string): CookieChoice {
	return parseCookieChoice(line) ?? 'decline';
}

function loadAnalytics(): void {
	if (document.getElementById(SPARK_TRACKER_ID)) {
		return;
	}

	const script = document.createElement('script');
	script.id = SPARK_TRACKER_ID;
	script.defer = true;
	script.src = SPARK_TRACKER_URL;
	document.head.appendChild(script);
}

export function applyCookieChoice(choice: CookieChoice): void {
	writeStorage(COOKIE_STORAGE_KEY, choice);
	if (choice === 'accept') {
		loadAnalytics();
	}
}

export function enableAnalyticsIfAllowed(): void {
	if (getCookieChoice() === 'accept') {
		loadAnalytics();
	}
}

export function cookiePromptLines(): string[] {
	return [
		heading('Cookie statement'),
		'',
		...wrapStyled(
			'This site sprinkles digital cookies to see what you love. They play nice — no personal info. Privacy first, like a squirrel and its acorns.',
			color.white,
		),
		'',
		color.white('Accept analytics cookies?'),
		muted('y / yes to accept · n / no or Enter to decline'),
		linkCommands(
			'Change later with: cookies accept | cookies decline',
			['cookies accept', 'cookies decline'],
			muted,
		),
		'',
	];
}
