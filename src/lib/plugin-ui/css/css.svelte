<script lang="ts">
	import css from '#app.css?inline';
	import { onMount } from 'svelte';
	import { themeWatch } from './utils';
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
		themeWatch((theme) => host?.classList.toggle(theme, theme === 'dark'));
	});
</script>

<svelte:element this={'style'}>{css} </svelte:element>
