import { accent, color, heading, muted, success } from '@/lib/ansi';
import { commandHelpResult, isHelpArg } from '@/lib/commands/help';
import { fail, ok } from '@/lib/commands/helpers';
import type { CommandResult } from '@/lib/commands/types';
import { readStorage, writeStorage } from '@/lib/storage';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STORAGE_KEY = 'subscribed-email';
const SUBSCRIBE_URL = '/scripts/subscribe.php';
const REQUEST_TIMEOUT_MS = 5000;

const SUBSCRIPTION_FAILED = 'Subscription failed. Please try again later.';
const SERVICE_UNREACHABLE = 'Could not reach the subscription service. Please try again later.';

type SubscribeResponse =
	{ kind: 'exists' } | { kind: 'success' } | { kind: 'error'; message: string };

/** The endpoint answers with plain `exists` or JSON `{ status?, message? }`. */
function parseSubscribeResponse(text: string): SubscribeResponse {
	if (text.trim() === 'exists') {
		return { kind: 'exists' };
	}

	try {
		const data = JSON.parse(text) as { status?: string; message?: string };

		if (data.message === 'exists') {
			return { kind: 'exists' };
		}

		if (data.status === 'success') {
			return { kind: 'success' };
		}

		return { kind: 'error', message: data.message || SUBSCRIPTION_FAILED };
	} catch {
		return { kind: 'error', message: SUBSCRIPTION_FAILED };
	}
}

async function requestSubscription(email: string): Promise<SubscribeResponse> {
	const res = await fetch(SUBSCRIBE_URL, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({ email }),
		signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
	});
	return parseSubscribeResponse(await res.text());
}

function subscribePage(...lines: string[]): CommandResult {
	return ok([heading('Subscribe'), '', ...lines]);
}

function showCurrentSubscription(): CommandResult {
	const existing = readStorage(STORAGE_KEY);

	if (!existing) {
		return fail('Usage: subscribe <email>', 'Get an email when a new blog post is published.');
	}

	return subscribePage(
		`Already subscribed as ${accent(existing)}`,
		muted('Another address: subscribe <email>'),
	);
}

export async function subscribeCommand(args: string[]): Promise<CommandResult> {
	if (isHelpArg(args[0])) {
		return commandHelpResult('subscribe');
	}

	const email = args.join(' ').trim().toLowerCase();

	if (!email) {
		return showCurrentSubscription();
	}

	if (!EMAIL_RE.test(email)) {
		return fail('Please enter a valid email address', 'Usage: subscribe you@example.com');
	}

	try {
		return subscriptionResult(email, await requestSubscription(email));
	} catch {
		return fail(SERVICE_UNREACHABLE);
	}
}

function subscriptionResult(email: string, response: SubscribeResponse): CommandResult {
	if (response.kind === 'error') {
		return fail(response.message);
	}

	writeStorage(STORAGE_KEY, email);

	if (response.kind === 'exists') {
		return subscribePage(
			color.yellow('This email is already subscribed.'),
			muted(`Stored locally as ${email}`),
		);
	}

	return subscribePage(
		success(`Subscribed ${email}.`),
		muted('You will be notified when a new blog post is published.'),
	);
}
