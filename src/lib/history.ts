import { readStorage, removeStorage, writeStorage } from '@/lib/storage';

/** Keep at most this many entries (oldest are dropped first). */
const MAX_ENTRIES = 100;

function loadEntries(storageKey: string | null): string[] {
	const stored = storageKey ? readStorage(storageKey) : null;
	if (!stored) {
		return [];
	}

	try {
		const parsed: unknown = JSON.parse(stored);
		return Array.isArray(parsed) ? parsed.filter((entry) => typeof entry === 'string') : [];
	} catch {
		return [];
	}
}

/**
 * Lines entered at a prompt, oldest first. Empty lines and repeats of the previous line are not
 * recorded. With a storage key the history survives page reloads.
 */
export class CommandHistory {
	private entries: string[];

	constructor(private readonly storageKey: string | null) {
		this.entries = loadEntries(storageKey).slice(-MAX_ENTRIES);
	}

	list(): readonly string[] {
		return this.entries;
	}

	add(line: string): void {
		const entry = line.trim();
		if (!entry || entry === this.entries.at(-1)) {
			return;
		}

		this.entries = [...this.entries, entry].slice(-MAX_ENTRIES);
		this.persist();
	}

	clear(): void {
		this.entries = [];
		if (this.storageKey) {
			removeStorage(this.storageKey);
		}
	}

	private persist(): void {
		if (this.storageKey) {
			writeStorage(this.storageKey, JSON.stringify(this.entries));
		}
	}
}

/** Commands typed at the shell prompt; persisted per browser. */
export const shellHistory = new CommandHistory('vonkos-history');

/** Lines typed in the scripts REPL; kept for this page load only. */
export const replHistory = new CommandHistory(null);
