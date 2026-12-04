<script lang="ts">
	import css from '#app.css?inline';
	import { browser } from '$app/env';
</script>

<svelte:head>
	{#if browser && !document.getElementById('covjson-stylesheet')}
		<svelte:element this={'style'} id="covjson-stylesheet">
			{[
				...(css.match(/@property\s+[^{]+\{[^}]*\}/g) ?? []),
				...(css.match(/@font-face\s*\{[^}]*\}/g) ?? [])
			].join('\n')}
		</svelte:element>
	{/if}
</svelte:head>

<svelte:element this={'style'}>{css} </svelte:element>
