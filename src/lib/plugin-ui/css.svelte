<script lang="ts">
	import css from '#app.css?inline';
	const process = (css: string) =>
		[
			...(css.match(/@property\s+[^{]+\{[^}]*\}/g) ?? []),
			...(css.match(/@font-face\s*\{[^}]*\}/g) ?? [])
		].join('\n');
	const str = process(css);
</script>

<svelte:head>
	{#if !document.getElementById('covjson-stylesheet')}
		<svelte:element this={'style'} id="covjson-stylesheet">
			{str}
		</svelte:element>
	{/if}
</svelte:head>

<svelte:element this={'style'}>{css} </svelte:element>
