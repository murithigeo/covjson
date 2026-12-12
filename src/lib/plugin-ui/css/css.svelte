<script lang="ts" module>
	/**
	 * Does not support SSR
	 */
	export function isDark(): boolean {
		const root = document.documentElement;

		if (root.classList.contains('dark') || root.dataset.theme === 'dark') return true;
		if (root.classList.contains('light') || root.dataset.theme === 'light') return false;

		return window.matchMedia('(prefers-color-scheme: dark').matches;
	}
</script>

<script lang="ts">
	import css from '#app.css?inline';
	import { onMount } from 'svelte';
	let id = 'covjson-stylesheet';

	let { host }: { host: HTMLElement | undefined } = $props();
	onMount(() => {
		if (document.getElementById('covjson-stylesheet')) return;
		const style = document.createElement('style');
		style.id = id;
		style.textContent = [
			...(css.match(/@property\s+[^{]+\{[^}]*\}/g) ?? []),
			...(css.match(/@font-face\s*\{[^}]*\}/g) ?? [])
		].join('\n');
		document.head.append(style);
		syncTheme(host);
	});
	function syncTheme(host?: HTMLElement): () => void {
		if (!host) return () => {};
		const root = document.documentElement;
		const mq = matchMedia('(prefers-color-scheme: dark)');

		const apply = () => host.classList.toggle('dark', isDark());

		const observer = new MutationObserver(apply);
		observer.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
		// Only watch `theme` on the host. Watching `class` would loop on our own toggle.
		observer.observe(host, { attributes: true, attributeFilter: ['theme'] });
		mq.addEventListener('change', apply);

		apply();

		return () => {
			observer.disconnect();
			mq.removeEventListener('change', apply);
		};
	}
</script>

<svelte:element this={'style'}>{css} </svelte:element>
