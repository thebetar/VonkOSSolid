import { commandToPath } from '@/lib/routes';

/** Mirror the command in the address bar so the current page can be shared. */
export function syncUrlForCommand(command: string): void {
	const path = commandToPath(command);
	const current = `${window.location.pathname}${window.location.search}`;

	if (path && path !== current) {
		window.history.replaceState(null, '', path);
	}
}

export function triggerDownload(url: string, filename: string): void {
	const anchor = document.createElement('a');
	anchor.href = url;
	anchor.download = filename;
	anchor.rel = 'noopener';
	document.body.appendChild(anchor);
	anchor.click();
	anchor.remove();
}

export function openInNewTab(url: string): void {
	window.open(url, '_blank', 'noopener,noreferrer');
}
