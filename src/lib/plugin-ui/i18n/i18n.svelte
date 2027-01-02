<svelte:options customElement="covjson-i18n" />

<script lang="ts">
	import Css from '../css/css.svelte';
	import type { I18NProps } from './types';
	import Component from './i18n-component.svelte';
	import { strToObject } from '../utils.svelte';

	let { data }: I18NProps = $props();
</script>

<Css host={$host()} />

<Component data={strToObject(data)} />
