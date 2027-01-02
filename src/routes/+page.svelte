<script lang="ts">
	import { Coverage } from '#lib/core/index.ts';
	import Maplibre from '#lib/site/maplibre/instance.svelte';
	import Source from '#lib/site/maplibre/source.svelte';
	import type { MaplibrePlugin } from '#lib/plugin-maplibre/index.ts';
	import {
		FillLayer,
		LineLayer,
		SymbolLayer,
		Control,
		type Map as MaplibreMap
	} from 'svelte-maplibre';
	import { ModeWatcher, toggleMode } from 'mode-watcher';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { SunIcon, MoonIcon, CircleChevronsDown } from '@lucide/svelte';
	import CoverageComponent from '#lib/plugin-ui/coverage/coverage-component.svelte';
	import type { CoverageJSON, NdArray } from 'coveragejson';
	import Editor from '#lib/site/json/Editor.svelte';
	const source = 'sample-data';

	let data = $state<Exclude<CoverageJSON, NdArray>>();
	const layers = [
		'polygon-based-coverages',
		'line-based-coverages',
		'point-based-coverages'
	] as const;
	let coverage = $state<Coverage>();

	const handleClick = (map: MaplibreMap) => {
		map.on('click', (e) => {
			coverage = undefined;
			const plugin = map.getSource?.<MaplibrePlugin>(source);
			const features = e.target.queryRenderedFeatures(e.point, { layers: [...layers] });
			if (!plugin || !features.length) return;
			const collection = plugin.getCoveragesFromFeatureList(features, e.lngLat);
			const cov = collection.coverages.at(0);
			if (!cov) return;
			cov.referencing = cov.referencing ?? collection.referencing;
			cov.parameters = new Map([...cov.parameters, ...collection.parameters]);
			coverage = cov;
		});
	};
</script>

<div
	class="mx-auto flex h-screen w-full flex-col content-center items-center gap-2 p-3 [&_a]:font-medium [&_a]:underline"
>
	<div class="flex flex-row">
		<ModeWatcher />
		<Button onclick={toggleMode} variant="outline" size="icon">
			<SunIcon
				class="h-[1.2rem] w-[1.2rem] scale-100 rotate-0 transition-all! dark:scale-0 dark:-rotate-90"
			/>
			<MoonIcon
				class="absolute h-[1.2rem] w-[1.2rem] scale-0 rotate-90 transition-all! dark:scale-100 dark:rotate-0"
			/>
			<span class="sr-only">Toggle theme</span>
		</Button>

		<Button href="#docs" variant="outline">Docs <CircleChevronsDown /></Button>
	</div>
	<div class="grid w-full grid-cols-1 md:grid-cols-3 gap-2" id="playground">
		<div class="h-75 w-full md:col-span-2 md:h-screen">
			<Maplibre>
				{#snippet children({ map })}
					{handleClick(map)}
					<Control position="top-left" class="h-screen w-sm max-w-sm md:h-full overflow-y-auto">
						{#if coverage}
							{#key coverage.uuid.concat(coverage.indices.values().toArray().join(':'))}
								<CoverageComponent data={coverage} id="popup-coverage" />
							{/key}
						{:else}
							<p>Click on a coverage to visualize data</p>
						{/if}
					</Control>
					<Source {data} id={source} buffer={10}>
						<FillLayer
							id={layers[0]}
							{source}
							filter={[
								'in',
								['get', 'domainType'],
								[
									'literal',
									['Grid', 'MultiPolygon', 'MultiPolygonSeries', 'PolygonSeries', 'Polygon']
								]
							]}
							paint={{ 'fill-color': 'grey', 'fill-opacity': 0.5 }}
							hoverCursor="pointer"
						/>
						<LineLayer
							{source}
							id={layers[1]}
							filter={['in', ['get', 'domainType'], ['literal', ['Grid', 'Section', 'Trajectory']]]}
							paint={{ 'line-color': 'black', 'line-width': 0.4 }}
							hoverCursor="pointer"
						/>
						<SymbolLayer
							id={layers[2]}
							{source}
							layout={{ 'icon-image': 'dot' }}
							hoverCursor="pointer"
							filter={[
								'in',
								['get', 'domainType'],
								[
									'literal',
									[
										'Point',
										'PointSeries',
										'VerticalProfile',
										'Section',
										'Trajectory',
										'MultiPoint',
										'MultiPointSeries'
									]
								]
							]}
						/>
					</Source>
				{/snippet}
			</Maplibre>
		</div>
		<Editor bind:data />
	</div>
</div>

<style>
	:global(#popup-coverage) {
		font-family: var(--ui-font);
	}
</style>
