<script lang="ts">
	import * as CodeBlock from '#lib/components/ui/code-block/index.ts';
	import { useHighlightedCode } from '#lib/hooks/use-highlighted-code.svelte.ts';
	import { Button } from '../components/ui/button';
	import type { WithRequiredProperty } from '../core';
	import type { CodeSample } from '../samples';
	import { DownloadIcon, TextWrapIcon } from '@lucide/svelte';

	type Props = WithRequiredProperty<CodeSample, 'title'> & {};
	let { code, lang, file, startLine, title, download: content }: Props = $props();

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
	<CodeBlock.Content {id} {wrap} lineNumbers {startLine}>
		{#each lines.current as line, index (index)}
			<CodeBlock.Line code={line} />
		{/each}
	</CodeBlock.Content>
</CodeBlock.Root>
