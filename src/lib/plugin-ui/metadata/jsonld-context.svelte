<script lang="ts">
	import type { getLdContext } from '#lib/core/utils.ts';
	import Logo from '#lib/assets/json-ld-logo.svg';
	import { NameSpaces } from '#lib/core/constants.ts';
	interface Props {
		'@context': ReturnType<typeof getLdContext>;
	}

	let { '@context': context }: Props = $props();
</script>

{#if typeof context === 'string' && context !== NameSpaces.covjson}
	<a href={context} rel="external"
		><img style="border:0px;" width="88" src={Logo} alt="json-ld-logo" /></a
	>
{/if}
