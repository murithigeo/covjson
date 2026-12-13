export type Theme = 'light' | 'dark';
export type ThemeWatchCallback = (theme: Theme) => void;

/**
 * Does not support SSR so use in a `onMount`
 */
export function themeWatch(cb: ThemeWatchCallback) {
	const apply = () => {
		const dark = isDark();
		cb(dark ? 'dark' : 'light');
	};
	const observer = new MutationObserver(apply);
	observer.observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['class', 'data-theme']
	});
	const mq = matchMedia('(prefers-color-scheme: dark)');
	mq.addEventListener('change', apply);
	apply();
	return () => {
		observer.disconnect();
		mq.removeEventListener('change', apply);
	};
}

export function isDark() {
	const root = document.documentElement;
	if (root.classList.contains('dark') || root.dataset.theme === 'dark') return true;
	if (root.classList.contains('light') || root.dataset.theme === 'light') return false;
	return window.matchMedia('(prefers-color-theme: dark)').matches;
}
