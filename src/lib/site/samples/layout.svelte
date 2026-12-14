<script>
	// Ensures that the element gets included in client bundle
	import '@murithigeo/covjson/plugin-ui/parameter';
	import '@murithigeo/covjson/plugin-ui/coverage-collection';
	import '@murithigeo/covjson/plugin-ui/i18n';
	import '@murithigeo/covjson/plugin-ui/coverage';
	import '@murithigeo/covjson/plugin-ui/parameter-group';
	import '@murithigeo/covjson/plugin-ui/range';

	let { children } = $props();
</script>

{@render children?.()}
