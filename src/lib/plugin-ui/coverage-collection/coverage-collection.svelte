<svelte:options customElement="covjson-coveragecollection" />

<script lang="ts">
	import Css from '../css/css.svelte';
	import { strToObject } from '../utils.svelte';
	import Component from './coverage-collection-component.svelte';
	import type { CoverageCollectionProps } from './types';

	let { data, colors, config, axisNames }: CoverageCollectionProps = $props();
</script>

<Css host={$host()} />
<Component
	data={strToObject(data)}
	config={strToObject(config)}
	colors={strToObject(colors)}
	axisNames={strToObject(axisNames)}
/>
