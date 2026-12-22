/** Lines that ↑ / ↓ step through. */
export interface BrowsableLines {
	lines: readonly string[];
	/** Start again after the last line instead of stopping there. */
	wrap: boolean;
}

/**
 * Steps through a list of lines with ↑ / ↓. The list is fixed when browsing starts, and going
 * back past the first line restores what was being typed.
 */
export class LineBrowser {
	private browsing: BrowsableLines | null = null;
	private position = 0;
	private draft = '';

	/** ↑: the next line of the list. `load` provides the list when `current` is left behind. */
	previous(current: string, load: () => BrowsableLines): string | null {
		if (!this.browsing) {
			const loaded = load();
			if (loaded.lines.length === 0) {
				return null;
			}

			this.browsing = loaded;
			this.position = 0;
			this.draft = current;
			return loaded.lines[0];
		}

		const { lines, wrap } = this.browsing;
		if (this.position < lines.length - 1) {
			this.position += 1;
		} else if (wrap) {
			this.position = 0;
		} else {
			return null;
		}
		return lines[this.position];
	}

	/** ↓: one line back; before the first line this returns the draft and ends browsing. */
	next(): string | null {
		if (!this.browsing) {
			return null;
		}

		if (this.position === 0) {
			const { draft } = this;
			this.reset();
			return draft;
		}

		this.position -= 1;
		return this.browsing.lines[this.position];
	}

	reset(): void {
		this.browsing = null;
		this.draft = '';
	}
}
