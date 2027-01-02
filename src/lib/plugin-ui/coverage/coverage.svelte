<svelte:options customElement="covjson-coverage" />

<script lang="ts">
	import type { Coverage, OnIndicesChange } from '#lib/core/index.ts';
	import Css from '../css/css.svelte';
	import { strToObject } from '../utils.svelte';
	import Component from './coverage-component.svelte';
	import type { CoverageProps } from './types';
	let {
		data,
		colors,
		id,
		axisNames,
		config,
		getPolygonLabel,
		labels,
		show,
		referencing,
		onRangeLoad
	}: CoverageProps = $props();

	const onIndicesChange: OnIndicesChange = (coverage, indices) => {
		const event = new CustomEvent<{ indices: typeof indices; coverage: Coverage }>(
			'IndicesChange',
			{ detail: { indices, coverage } }
		);
		$host().dispatchEvent(event);
	};
</script>

<Css host={$host()} />
<Component
	data={strToObject(data)}
	colors={strToObject(colors)}
	{id}
	axisNames={strToObject(axisNames)}
	config={strToObject(config)}
	{getPolygonLabel}
	labels={strToObject(labels)}
	{onIndicesChange}
	show={strToObject(show)}
	referencing={strToObject(referencing)}
/>
