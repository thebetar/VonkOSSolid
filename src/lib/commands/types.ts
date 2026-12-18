/**
 * What the terminal does with a command's output:
 * - `print`: replace the screen with `lines`
 * - `append`: add `lines` below the current output (shell-style commands, the REPL)
 * - `clear`: clear the screen and show a fresh prompt
 * - `reboot`: clear the screen and replay the boot sequence
 * - `none`: just show a fresh prompt
 */
export type CommandAction = 'print' | 'none' | 'append' | 'clear' | 'reboot';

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
	/** Open this URL in a new tab (best effort: popup blockers may stop it). */
	openUrl?: string;
	/**
	 * The command that renders the same page, used for the shareable URL and for re-rendering
	 * after a resize, e.g. `blog get <slug>` for `cat ~/blogs/<slug>.md`.
	 */
	canonical?: string;
	/** Leave out the help tip under a printed page (errors, the help overview, the REPL, …). */
	hideHelpTip?: boolean;
}
