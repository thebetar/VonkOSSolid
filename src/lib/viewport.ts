/** Keep in sync with the `max-width: 640px` media queries in index.css. */
const MOBILE_MAX_WIDTH = 640;

/** True when the browser viewport is phone-sized (always false outside a browser). */
export function isMobileViewport(): boolean {
	return (
		typeof window !== 'undefined' && window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`).matches
	);
}
