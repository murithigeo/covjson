export type Theme = 'light' | 'dark';
export type ThemeWatchCallback = (theme: Theme) => void;

/**
 * Does not support SSR so use in a `onMount`
 */
export function themeWatch(cb: ThemeWatchCallback) {
	if (typeof window === 'undefined') return () => {};
	const root = document.documentElement;
	const isDark = () => {
		if (root.classList.contains('dark') || root.dataset.theme === 'dark') return true;
		if (root.classList.contains('light') || root.dataset.theme === 'light') return false;
		return window.matchMedia('(prefers-color-scheme: dark)').matches;
	};
	const apply = () => {
		const dark = isDark();
		cb(dark ? 'dark' : 'light');
	};
	const observer = new MutationObserver(apply);
	observer.observe(root, {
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
