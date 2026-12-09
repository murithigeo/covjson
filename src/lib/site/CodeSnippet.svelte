<script lang="ts">
	import * as CodeBlock from '#lib/components/ui/code-block/index.ts';
	import { useHighlightedCode } from '#lib/hooks/use-highlighted-code.svelte.ts';
	import { Button } from '../components/ui/button';
	import type { WithRequiredProperty } from '../core';
	import type { CodeSample } from '../samples';
	import { DownloadIcon, TextWrapIcon } from '@lucide/svelte';

	interface Props extends WithRequiredProperty<CodeSample, 'title'> {
		expanded?: boolean;
	}
	let { code, lang, file, startLine, title, expanded, download: content }: Props = $props();

	let wrap = $state(true);
	const lines = useHighlightedCode(
		() => code,
		() => lang
	);
	let id = $props.id();
	function download() {
		const url = URL.createObjectURL(new Blob([content ?? ''], { type: 'text/plain' }));
		const link = document.createElement('a');
		link.href = url;
		link.download = `${title}.${lang}`;
		link.click();
		URL.revokeObjectURL(url);
	}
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
			<Button variant="ghost" size="icon-xs" aria-label="Download" onclick={download}>
				<DownloadIcon />
			</Button>
			<CodeBlock.CopyButton value={code} />
		</CodeBlock.Actions>
	</CodeBlock.Header>
	<CodeBlock.Content
		{id}
		{wrap}
		lineNumbers
		{startLine}
		// class={expanded ? '' : 'max-h-64 scroll-fade-y overflow-y-hidden'}
	>
		{#each lines.current as line, index (index)}
			<CodeBlock.Line code={line} />
		{/each}
	</CodeBlock.Content>
	<!-- <CodeBlock.Footer class="justify-center">
		<Button
			variant="ghost"
			size="xs"
			aria-expanded={expanded}
			aria-controls={id}
			onclick={() => (expanded = !expanded)}
		>
			{expanded ? 'Show less' : 'Show more'}
		</Button>
	</CodeBlock.Footer> -->
</CodeBlock.Root>
