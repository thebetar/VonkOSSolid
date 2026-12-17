export type CommandAction = 'print' | 'none' | 'append';

export type ScrollTarget = 'top' | 'bottom';

export interface CommandResult {
	action: CommandAction;
	lines?: string[];
	/** Where to leave the viewport after printing (default top for readability). */
	scrollTo?: ScrollTarget;
	download?: {
		url: string;
		filename: string;
	};
}
