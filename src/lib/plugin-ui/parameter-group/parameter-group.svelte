<svelte:options customElement="covjson-parametergroup" />

<script lang="ts">
	import Css from '../css/css.svelte';
	import { strToObject } from '../utils.svelte';
	import Component from './parameter-group-component.svelte';
	import type { ParameterGroupProps } from './types';

	let { data }: ParameterGroupProps = $props();
</script>

<Css host={$host()} />
<Component data={strToObject(data)} />
