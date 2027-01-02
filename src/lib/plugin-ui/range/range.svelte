<svelte:options customElement="covjson-range" />

<script lang="ts">
	import Css from '../css/css.svelte';
	import { strToBoolean, strToObject } from '../utils.svelte';
	import Component from './range-component.svelte';
	import type { Props } from './types';
	let { data, key, resolver, axesSize, totalSize, labels, flatKey, categoric }: Props = $props();
</script>

<Css host={$host()} />
<Component
	data={strToObject(data)}
	{key}
	{resolver}
	axesSize={strToObject(axesSize)}
	{totalSize}
	labels={strToObject(labels)}
	{flatKey}
	categoric={strToBoolean(categoric)}
/>
