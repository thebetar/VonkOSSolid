import { onCleanup, onMount } from 'solid-js';
import { TerminalSession } from '@/lib/terminal';

export function Terminal() {
	let screenElement!: HTMLDivElement;

	onMount(() => {
		const session = new TerminalSession({ screen: screenElement });
		onCleanup(() => session.dispose());
	});

	return (
		<div class="terminal-root">
			<div class="terminal-screen" ref={screenElement} />
		</div>
	);
}
