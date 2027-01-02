<svelte:options customElement="covjson-parameter" />

<script lang="ts">
	import Component from './parameter-component.svelte';
	import Css from '#lib/plugin-ui/css/css.svelte';
	import type { ParameterProps } from './types';
	import { strToObject, strToBoolean } from '../utils.svelte';

	let { data, color, stats, showTitle, key }: ParameterProps = $props();
</script>

<Css host={$host()} />

<Component
	data={strToObject<typeof data>(data)}
	color={strToObject<typeof color>(color)}
	stats={strToObject<typeof stats>(stats)}
	showTitle={strToBoolean(showTitle)}
	{key}
/>
