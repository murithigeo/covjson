<script lang="ts">
	import * as CodeBlock from '#lib/components/ui/code-block/index.ts';
	import { useHighlightedCode } from '#lib/hooks/use-highlighted-code.svelte.ts';
	import { Button } from '../components/ui/button';
	import { TextWrapIcon } from '@lucide/svelte';
	import type { Sample } from './samples';

	let { code, lang, file }: Sample = $props();

	let wrap = $state(true);
	const lines = useHighlightedCode(
		() => code,
		() => lang
	);
	let id = $props.id();
</script>

<CodeBlock.Root>
	<CodeBlock.Header>
		{#if file}
			<a href={file}>
				<CodeBlock.Title>{file}</CodeBlock.Title>
			</a>
		{/if}
		<CodeBlock.Actions>
			<Button
				variant="ghost"
				size="icon-xs"
				aria-label="Wrap lines"
				aria-pressed={wrap}
				class="aria-pressed:text-foreground"
				onclick={() => (wrap = !wrap)}
			>
				<TextWrapIcon />
			</Button>

			<CodeBlock.CopyButton value={code} />
		</CodeBlock.Actions>
	</CodeBlock.Header>
	<CodeBlock.Content {id} {wrap} lineNumbers>
		{#each lines.current as line, index (index)}
			<CodeBlock.Line code={line} />
		{/each}
	</CodeBlock.Content>
</CodeBlock.Root>
