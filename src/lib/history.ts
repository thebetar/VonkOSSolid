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
 * Lines entered at a prompt, browsable with ↑/↓ like a shell. Empty lines and repeats of the
 * previous line are not recorded. With a storage key the history survives page reloads.
 */
export class CommandHistory {
	private entries: string[];
	/** Entry shown while browsing; `entries.length` means the line being typed. */
	private position: number;
	/** The line that was being typed when browsing started, restored at the bottom. */
	private draft = '';

	constructor(private readonly storageKey: string | null) {
		this.entries = loadEntries(storageKey).slice(-MAX_ENTRIES);
		this.position = this.entries.length;
	}

	list(): readonly string[] {
		return this.entries;
	}

	add(line: string): void {
		const entry = line.trim();
		this.resetNavigation();

		if (!entry || entry === this.entries.at(-1)) {
			return;
		}

		this.entries = [...this.entries, entry].slice(-MAX_ENTRIES);
		this.position = this.entries.length;
		this.persist();
	}

	clear(): void {
		this.entries = [];
		this.resetNavigation();
		if (this.storageKey) {
			removeStorage(this.storageKey);
		}
	}

	/** Step to the previous entry (↑). `current` is kept as the draft when leaving it. */
	previous(current: string): string | null {
		if (this.position === 0) {
			return null;
		}

		if (this.position === this.entries.length) {
			this.draft = current;
		}

		this.position -= 1;
		return this.entries[this.position];
	}

	/** Step to the next entry (↓); past the newest entry this returns the draft. */
	next(): string | null {
		if (this.position >= this.entries.length) {
			return null;
		}

		this.position += 1;
		return this.position === this.entries.length ? this.draft : this.entries[this.position];
	}

	resetNavigation(): void {
		this.position = this.entries.length;
		this.draft = '';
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
