<script lang="ts">
	import * as CodeBlock from '#lib/components/ui/code-block/index.ts';
	import { useHighlightedCode } from '#lib/hooks/use-highlighted-code.svelte.ts';
	import type { Sample } from '../samples';

	let { code, lang, file }: Sample = $props();

	const lines = useHighlightedCode(
		() => code,
		() => lang
	);
</script>

<CodeBlock.Root>
	<CodeBlock.Header>
		{#if file}
			<a href={file}>
				<CodeBlock.Title>{file}</CodeBlock.Title>
			</a>
		{/if}
		<CodeBlock.Actions>
			<CodeBlock.CopyButton value={code} />
		</CodeBlock.Actions>
	</CodeBlock.Header>
	<CodeBlock.Content wrap lineNumbers>
		{#each lines.current as line, index (index)}
			<CodeBlock.Line code={line} />
		{/each}
	</CodeBlock.Content>
</CodeBlock.Root>
