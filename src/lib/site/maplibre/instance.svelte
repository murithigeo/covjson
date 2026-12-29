<script lang="ts">
	import {
		addSourceType,
		setWorkerUrl,
		type PropertyValueSpecification,
		type ProjectionDefinitionSpecification
	} from 'maplibre-gl';
	import { GlobeIcon, MapIcon } from '@lucide/svelte';
	import type { ComponentProps } from 'svelte';
	import { Control, ControlButton, MapLibre } from 'svelte-maplibre';
	import { MaplibrePlugin } from '#lib/plugin-maplibre/index.js';
	import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
	setWorkerUrl(workerUrl);

	interface Props {
		children?: ComponentProps<typeof MapLibre>['children'];
	}
	let { children: children_ }: Props = $props();

	//@ts-expect-error plugin doesnt conform to Source
	addSourceType('coveragejson', MaplibrePlugin).catch(() => {});
	let type = $state<PropertyValueSpecification<ProjectionDefinitionSpecification>>('mercator');
</script>

<MapLibre
	class="h-full w-full"
	standardControls="top-right"
	style="https://api.maptiler.com/maps/winter-v4/style.json?key=pj3BZkbRpSWczKG2Ml2w"
	projection={{ type }}
	>{#snippet children({ ...props })}
		<Control position="top-right">
			<ControlButton
				onclick={() => {
					if (type === 'mercator') type = 'globe';
					else type = 'mercator';
				}}
			>
				{#if type === 'mercator'}
					<GlobeIcon class="stroke-black dark:stroke-white" />
				{:else}
					<MapIcon class="stroke-black dark:stroke-white" />
				{/if}
			</ControlButton>
		</Control>
		{@render children_?.(props)}
	{/snippet}</MapLibre
>
