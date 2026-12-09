<script lang="ts">
	import CodeSnippet from './CodeSnippet.svelte';

	interface Props {
		token: { text: string };
	}
	let { token }: Props = $props();
</script>

<CodeSnippet code={token.text} lang="md" title="" download={token.text} />
