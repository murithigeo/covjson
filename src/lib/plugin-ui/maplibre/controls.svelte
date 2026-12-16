<script lang="ts">
	import { MaplibrePlugin } from '#lib/plugin-maplibre/index.ts';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Checkbox } from '#lib/components/ui/checkbox/index.ts';
	import * as Field from '#lib/components/ui/field/index.ts';
	import * as ButtonGroup from '#lib/components/ui/button-group/index.ts';
	import type { SvelteSet } from 'svelte/reactivity';
	import { CoverageCollection } from '#lib/core/index.ts';
	import { ControlGroup, ControlButton } from 'svelte-maplibre';

	interface Props {
		selected: SvelteSet<string>;
		data: CoverageCollection;
	}

	let { selected = $bindable(), data }: Props = $props();

	$inspect(selected);
</script>

<Field.Set class="**:data-[slot=field-label]:text-xs **:data-[slot=field-label]:normal-case">
	<Field.Legend variant="label">Parameters</Field.Legend>
	<Field.Description>Parameters available on this collection</Field.Description>
	<Field.Group>
		{#each data.parameterGroups as group, i}
			<Field.Group>
				{#each group.members as id (id)}
					<Field.Field orientation="horizontal">
						<Checkbox
							id="finder-parameters-{id}"
							bind:checked={
								() => selected.has(id),
								(checked) => {
									if (checked) selected.add(id);
									else selected.delete(id);
								}
							}
						/>
						<Field.Label for="finder-parameter-{id}" class="normal-case">{id}</Field.Label>
					</Field.Field>
				{/each}
			</Field.Group>
		{/each}
	</Field.Group>
	<Field.Group class="gap-3" id="parameters">
		{#each data.parameters as [id] (id)}
			<Field.Field orientation="horizontal">
				<Checkbox id="finder-parameters-{id}" checked />
				<Field.Label for="finder-parameter-{id}" class="normal-case">{id}</Field.Label>
			</Field.Field>
		{/each}
	</Field.Group>
</Field.Set>
