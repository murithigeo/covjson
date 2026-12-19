<script lang="ts">
	import { Checkbox } from '#lib/components/ui/checkbox/index.ts';
	import { type SvelteSet } from 'svelte/reactivity';
	import { CoverageCollection } from '#lib/core/index.ts';
	import * as Accordion from '#lib/components/ui/accordion/index.ts';
	import Parameter from '../parameter/parameter.svelte';
	import type { Colors } from '../types';
	import { Label } from '#lib/components/ui/label/index.ts';
	interface Props {
		selected: SvelteSet<string>;
		data: CoverageCollection;
		colors?: Colors;
	}

	let { selected = $bindable(), data, colors = {} }: Props = $props();
</script>

<div class="inset-0 z-10 bg-white p-4 dark:bg-black">
	<Accordion.Root type="multiple">
		{#each data.parameters as [key, parameter] (key)}
			<Accordion.Item value={key}>
				<Accordion.Trigger class="flex w-full flex-row content-end"
					><Label>{key}</Label>
					<Checkbox
						bind:checked={
							() => selected.has(key),
							(checked) => {
								if (checked) selected.add(key);
								else selected.delete(key);
							}
						}
					/></Accordion.Trigger
				>
				<Accordion.Content>
					<Parameter data={parameter} color={colors?.[key]} />
				</Accordion.Content>
			</Accordion.Item>
		{/each}
	</Accordion.Root>
</div>
