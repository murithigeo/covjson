<script>
	import Parameter from '#lib/plugin-ui/parameter/parameter.svelte';
	import data from './parameter.json5';
</script>

<Parameter {data} key="FOO" showTitle />
