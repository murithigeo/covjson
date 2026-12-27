<script lang="ts">
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Coverage } from '#lib/core/index.ts';
	import Maplibre from '#lib/site/maplibre/instance.svelte';
	import Source from '#lib/site/maplibre/source.svelte';
	import * as ButtonGroup from '#lib/components/ui/button-group/index.ts';
	import type { MaplibrePlugin, MaplibrePluginOptions } from '#lib/plugin-maplibre/index.ts';
	import preloads from '#lib/site/data.ts';
	import { FillLayer, LineLayer, SymbolLayer, Control } from 'svelte-maplibre';
	import type { MapLayerMouseEvent, MapLayerTouchEvent } from 'maplibre-gl';
	import { ModeWatcher, toggleMode } from 'mode-watcher';
	import { Button } from '#lib/components/ui/button/index.ts';
	import Ajv from 'ajv';
	import {
		SunIcon,
		MoonIcon,
		CircleChevronsDown,
		ArrowRight,
		FileBracesIcon,
		LinkIcon,
		type LucideProps,
		CloudCheckIcon
	} from '@lucide/svelte';
	import CoverageComponent from '#lib/plugin-ui/coverage/coverage.svelte';
	import schema from '#lib/site/schemas/1.0.json' with { type: 'json' };
	import { load } from '#lib/core/index.ts';
	import CodeMirror from 'svelte-codemirror-editor';
	import { jsonSchema } from 'codemirror-json-schema';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.ts';
	import type { Component } from 'svelte';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import * as DropdownMenu from '#lib/components/ui/dropdown-menu/index.ts';
	import presets from '#lib/site/data.ts';
	const source = 'sample-data';

	type NonStringData = Exclude<MaplibrePluginOptions['data'], string>;
	let data = $state<MaplibrePluginOptions['data']>(preloads['Sample.Grid Multi ZT']);
	let value = $state<NonStringData>();

	$effect(() => loadData(data));
	let coverage = $state<Coverage>();

	const handleClick = (plugin: MaplibrePlugin, e: MapLayerMouseEvent | MapLayerTouchEvent) => {
		coverage = undefined;
		const collection = plugin.queryMapEvent(e);
		const cov = collection.coverages.at(0);
		if (!cov) return;
		cov.referencing = cov.referencing ?? collection.referencing;
		cov.parameters = new Map([...cov.parameters, ...collection.parameters]);
		console.log(cov.parameters);
		coverage = cov;
	};

	function loadData(data: MaplibrePluginOptions['data']): void {
		if (typeof data === 'object') value = data;
		else load(data).then((d) => (value = d));
	}

	let inputType = $state<'file' | 'url'>('url');

	let files = $state<FileList>();
	let url = $state<string>();

	const icons = { file: FileBracesIcon, url: LinkIcon } satisfies Record<
		typeof inputType,
		Component<LucideProps>
	>;
	const validator = new Ajv().compile(schema);
	const getValue = () => JSON.stringify(value ?? {}, null, 2);
	const setValue = (v: string) => {
		const val = JSON.parse(v);
		const valid = validator(val);
		if (valid) value = val;
		else {
			console.log(validator.errors);
			// Render errors
		}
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
	<div class="grid w-full grid-cols-1 md:grid-cols-3" id="playground">
		<div class="h-75 w-full md:col-span-2 md:h-screen">
			<Maplibre>
				<Control position="top-left" class="h-30 w-full max-w-sm md:h-full">
					{#if coverage}
						{#key coverage.uuid.concat(coverage.indices.values().toArray().join(':'))}
							<CoverageComponent data={coverage} id="popup-coverage" />
						{/key}
					{:else}
						<p>Click on a coverage to visualize data</p>
					{/if}
				</Control>
				<Source bind:data={value} id={source} buffer={10} onData={() => (coverage = undefined)}>
					{#snippet children({ source: sourceLayer })}
						<FillLayer
							id="polygon-based-coverages"
							{source}
							onclick={(e) => handleClick(sourceLayer, e.event)}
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
							id="line-based-coverages"
							onclick={(e) => handleClick(sourceLayer, e.event)}
							filter={['in', ['get', 'domainType'], ['literal', ['Grid', 'Section', 'Trajectory']]]}
							paint={{ 'line-color': 'black', 'line-width': 0.4 }}
							hoverCursor="pointer"
						/>
						<SymbolLayer
							id="point-based-coverages"
							{source}
							onclick={(e) => handleClick(sourceLayer, e.event)}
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
					{/snippet}
				</Source>
			</Maplibre>
		</div>
		<div class="h-screen gap-2 grid overflow-auto pr-5 w-auto">
			<ButtonGroup.Root class="w-full space-x-2">
				<ToggleGroup.Root
					type="single"
					variant="outline"
					bind:value={inputType}
					orientation="vertical"
					class="mr-2"
				>
					{#each Object.entries(icons) as [value, Icon], i (i)}
						<ToggleGroup.Item {value}>
							<Icon class={inputType === value ? 'fill-foreground' : ''} />
						</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
				{#if inputType === 'file'}
					<Input type="file" bind:files />
				{:else}
					<Textarea bind:value={url} />
				{/if}
				<ButtonGroup.Root orientation="vertical">
					<Button
						aria-label="Load"
						size="icon"
						variant="outline"
						onclick={() => {
							if (inputType === 'file') {
								files
									?.item(0)
									?.text()
									.then((txt) => (value = JSON.parse(txt)));
							} else if (url) data = url;
						}}
					>
						<ArrowRight />
					</Button>
					<DropdownMenu.Root>
						<DropdownMenu.Trigger>
							{#snippet child({ props })}
								<Button {...props} variant="outline" class="pl-2!">
									<CloudCheckIcon />
								</Button>
							{/snippet}
						</DropdownMenu.Trigger>
						<DropdownMenu.Content align="end" class="w-auto">
							{#each Object.entries(presets) as [k, url] (k)}
								<DropdownMenu.CheckboxItem onclick={() => (data = url)} checked={url === data}>
									{k}
								</DropdownMenu.CheckboxItem>
							{/each}
						</DropdownMenu.Content>
					</DropdownMenu.Root>
				</ButtonGroup.Root>
			</ButtonGroup.Root>

			<CodeMirror lineWrapping bind:value={getValue, setValue} extensions={[jsonSchema(schema)]} />
		</div>
	</div>
</div>

<style>
	:global(#popup-coverage) {
		font-family: var(--ui-font);
	}
</style>
