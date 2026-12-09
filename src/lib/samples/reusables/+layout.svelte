<script lang="ts">
	// Import the browser entry from a root layout so SvelteKit includes it in the client build
	import '@murithigeo/covjson/plugin-ui/<>';

	let { children } = $props();
</script>

{@render children()}
