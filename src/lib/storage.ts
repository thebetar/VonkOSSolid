/**
 * Web Storage access that never throws: storage can be missing (SSR), disabled (privacy
 * settings) or full. Reads then return null and writes are silently skipped.
 */

type StorageArea = 'local' | 'session';

function storage(area: StorageArea): Storage | null {
	try {
		return area === 'local' ? globalThis.localStorage : globalThis.sessionStorage;
	} catch {
		return null;
	}
}

export function readStorage(key: string, area: StorageArea = 'local'): string | null {
	try {
		return storage(area)?.getItem(key) ?? null;
	} catch {
		return null;
	}
}

export function writeStorage(key: string, value: string, area: StorageArea = 'local'): void {
	try {
		storage(area)?.setItem(key, value);
	} catch {
		// Storage is unavailable or full; the value just won't persist.
	}
}

export function removeStorage(key: string, area: StorageArea = 'local'): void {
	try {
		storage(area)?.removeItem(key);
	} catch {
		// Nothing to remove when storage is unavailable.
	}
}
