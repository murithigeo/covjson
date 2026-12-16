<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import * as Sheet from '#lib/components/ui/sheet/index.ts';
	import DataInput from '#lib/site/input.svelte';
	import CodeSnippet from '#lib/site/CodeSnippet.svelte';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import CollectionComponent from '#lib/plugin-ui/collection/coverage-collection.svelte';
	import { CoverageCollection } from '#lib/core/index.ts';
	import Maplibre from '#lib/site/maplibre/instance.svelte';
	import Source from '#lib/site/maplibre/source.svelte';
	import type { MaplibrePlugin, MaplibrePluginOptions } from '#lib/plugin-maplibre/index.ts';
	import preloads from '#lib/site/data.ts';
	import { FillLayer, LineLayer, SymbolLayer, Control } from 'svelte-maplibre';
	import type { MapLayerMouseEvent, MapLayerTouchEvent } from 'maplibre-gl';
	import samples, { type Samples, type Sample } from '#lib/site/samples/index.ts';
	import { ModeWatcher, toggleMode } from 'mode-watcher';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import { SunIcon, MoonIcon, CircleChevronsDown } from '@lucide/svelte';
	import { JsonView } from '@zerodevx/svelte-json-view';
	import MaplibreControls from '#lib/plugin-ui/maplibre/controls.svelte';
	import { SvelteSet } from 'svelte/reactivity';
	const source = 'sample-data';
	const variant = 'secondary';

	let data = $state<MaplibrePluginOptions['data']>(preloads['Sample.Grid Multi ZT']);

	let _data = $state<CoverageCollection>(
		new CoverageCollection({ type: 'CoverageCollection', coverages: [] })
	);

	const handleClick = (plugin: MaplibrePlugin, e: MapLayerMouseEvent | MapLayerTouchEvent) => {
		_data = plugin.queryMapEvent(e);
	};
	let selected = new SvelteSet<string>();
	$inspect(selected);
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
		<Sheet.Root>
			<Sheet.Trigger class={buttonVariants({ variant: 'outline' })}>Load Data</Sheet.Trigger>
			<Sheet.Content class="gap-2"
				><Sheet.Header
					><Sheet.Title>Load CoverageJSON</Sheet.Title>
					<Sheet.Description>Ranges are not supported</Sheet.Description></Sheet.Header
				>
				<div class="h-screen gap-2 overflow-auto">
					<Tabs.Root value="url" class="px-4" orientation="horizontal">
						<Tabs.List>
							<Tabs.Trigger value="file">File</Tabs.Trigger>
							<Tabs.Trigger value="json">JSON</Tabs.Trigger>
							<Tabs.Trigger value="url">URL</Tabs.Trigger>
						</Tabs.List>
						<Tabs.Content value="file">
							<DataInput bind:data type="file" />
						</Tabs.Content>
						<Tabs.Content value="json">
							<DataInput bind:data type="text" />
						</Tabs.Content>
						<Tabs.Content value="url">
							<DataInput bind:data type="url" />
						</Tabs.Content>
					</Tabs.Root>
					<div class="px-4">
						<JsonView json={data} />
					</div>
				</div>
			</Sheet.Content>
		</Sheet.Root>
		<Button href="#docs" variant="outline">Docs <CircleChevronsDown /></Button>
	</div>
	<div class="grid w-full grid-cols-1 md:grid-cols-2" id="playground">
		<div class="h-full w-full">
			<Maplibre>
				{#snippet children()}
					<Control position="bottom-left">
						<MaplibreControls data={_data} bind:selected />
					</Control>
					<Source bind:data onData={(coll) => (_data = coll)} id={source} buffer={10}>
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
							/>
							<LineLayer
								{source}
								id="line-based-coverages"
								onclick={(e) => handleClick(sourceLayer, e.event)}
								filter={[
									'in',
									['get', 'domainType'],
									['literal', ['Grid', 'Section', 'Trajectory']]
								]}
								paint={{ 'line-color': 'black', 'line-width': 0.4 }}
							/>
							<SymbolLayer
								id="point-based-coverages"
								{source}
								onclick={(e) => handleClick(sourceLayer, e.event)}
								layout={{ 'icon-image': 'bulldozer' }}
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
				{/snippet}
			</Maplibre>
		</div>
		<div class="h-screen overflow-y-auto">
			<CollectionComponent data={_data} />
		</div>
	</div>
	<div class="colspan-1">
		<p>
			Implements the following as treeshakeable ES-Modules with variants capable of use as
			framework-agnostic Custom Elements
		</p>
	</div>
	<div
		class="grid grid-cols-1 **:data-[slot=card-content]:max-h-90 **:data-[slot=card-content]:scroll-fade **:data-[slot=card-content]:overflow-y-auto md:grid-cols-2"
		id="docs"
	>
		<Card.Root id="integrations" class="col-span-1 w-full md:col-span-2">
			<Card.Header>
				<Card.Title>Integrations</Card.Title>
				<Card.Description
					>Being spatio-temporal, linking these two aspects is the key to effective use of this
					format</Card.Description
				>
				<Card.Action>
					<Badge {variant}>Integrations</Badge>
				</Card.Action>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples })}
			</Card.Content>
		</Card.Root>
		<Card.Root id="domain">
			<Card.Header>
				<Card.Title>Domain</Card.Title>
				<Card.Description
					>A domain object is a CoverageJSON object which defines a set of positions and their
					extent in one or more referencing systems</Card.Description
				>
				<Card.Action>
					<Badge {variant}>CoverageJSON</Badge>
				</Card.Action>
			</Card.Header>
		</Card.Root>
		<Card.Root id="range">
			<Card.Header>
				<Card.Title>Range</Card.Title>
				<Card.Description>
					Implements the <a
						href="https://docs.ogc.org/cs/21-069r2/21-069r2.html#_0c82b6df-30f7-4d54-b90f-a0f98e75deed"
						class="font-medium">NdArray</a
					>
					and the
					<a
						href="https://docs.ogc.org/cs/21-069r2/21-069r2.html#_57f9bc0e-3cd5-4c33-a213-4fbd9b3bfaf9"
						>TiledNdArray</a
					> containing linked NdArray documents as a single unified interface
				</Card.Description>
				<Card.Action>
					<Badge {variant}>CoverageJSON</Badge>
				</Card.Action>
			</Card.Header>
			<Card.Content></Card.Content>
		</Card.Root>
		<Card.Root id="coverage-collection">
			<Card.Header>
				<Card.Title>Coverage Collection</Card.Title>
				<Card.Description
					>Contains multiple coverages often sharing the same Referencing and Parameter metadata</Card.Description
				>
				<Card.Action>
					<Badge {variant}>CoverageJSON</Badge>
				</Card.Action>
			</Card.Header>
		</Card.Root>

		<Card.Root id="coverage">
			<Card.Header>
				<Card.Title>Coverage</Card.Title>
				<Card.Description
					>Combines the <a href="#domain">Domain</a>, <a href="#parameter">Parameter</a>,
					<a href="#range">Range</a> documents to describe environmental values
				</Card.Description>
				<Card.Action>
					<Badge {variant}>CoverageJSON</Badge>
				</Card.Action>
			</Card.Header>
		</Card.Root>
		<Card.Root id="i18n">
			<Card.Header>
				<Card.Title>I18N</Card.Title>
				<Card.Description
					>Represents a string in multiple languages where each key is a language tag as defined in
					<a href="http://tools.ietf.org/html/bcp47">BCP 47</a>, and the value is the string in that
					language.
				</Card.Description>
				<Card.Action>
					<Badge {variant}>Internationalization</Badge>
				</Card.Action>
			</Card.Header>
		</Card.Root>
		<Card.Root id="parameter">
			<Card.Header>
				<Card.Title>Parameter</Card.Title>
				<Card.Description
					>Parameter objects represent metadata about the values of the coverage in terms of the
					observed property (like water temperature), the units, and categorical classes.</Card.Description
				>
				<Card.Action>
					<Badge {variant}>Metadata</Badge>
				</Card.Action>
			</Card.Header>
		</Card.Root>

		<Card.Root id="parameter-group">
			<Card.Header>
				<Card.Title>Parameter Group</Card.Title>
				<Card.Description
					>Parameter group objects represent logical groups of parameters, for example vector
					quantities.</Card.Description
				>
				<Card.Action>
					<Badge {variant}>Metadata</Badge>
				</Card.Action>
			</Card.Header>
		</Card.Root>

		<Card.Root id="credit">
			<Card.Header>
				<Card.Title>Credit</Card.Title>
				<Card.Description>Tomorrow comes.</Card.Description>
				<Card.Action>
					<Badge {variant}>Misc</Badge>
				</Card.Action>
			</Card.Header>
			<Card.Content>
				<p class="font-medium">
					The following projects use the foundations set in the following projects:
				</p>
				<ul class="flex w-full flex-wrap gap-2">
					<li><a href="https://github.com/Reading-eScience-Centre/covutils">covutils</a></li>
					<li>
						<a href="https://github.com/Reading-eScience-Centre/leaflet-coverage"
							>leaflet-coverage</a
						>
					</li>
					<li>
						<a href="https://github.com/Reading-eScience-Centre/covjson-reader">covjson-reader</a>
					</li>
				</ul>
				<p>
					I started working on this project towards the latter half of 2025. At the end of August
					2025, I was trying to modernize the aforementioned projects but my computer died before I
					made a single commit.
					<br />By the time my sister gave me her laptop as a loaner, I had stopped understanding
					the code and how to came together. So I started this project instead. So a year later,
					this is the result.
				</p>
			</Card.Content>
		</Card.Root>
	</div>
</div>

{#snippet Code({ samples }: { samples: Samples })}
	<div
		class="**:data-[slot=tabs-list]:w-full **:data-[slot=tabs-list]:max-w-full **:data-[slot=tabs-list]:min-w-0 **:data-[slot=tabs-list]:scroll-pbe-2 **:data-[slot=tabs-list]:scrollbar-thin **:data-[slot=tabs-list]:justify-start **:data-[slot=tabs-list]:gap-2 **:data-[slot=tabs-list]:overflow-x-auto **:data-[slot=tabs-list]:overflow-y-hidden"
	>
		<Tabs.Root value={Object.keys(samples)[0]} class="w-full">
			<Tabs.List variant="line">
				{#each Object.keys(samples) as value (value)}
					<Tabs.Trigger {value}>{value}</Tabs.Trigger>
				{/each}
			</Tabs.List>
			{#each Object.entries(samples) as [key, value] (key)}
				<Tabs.Content value={key}>
					{#if 'code' in value}
						{@render RenderSample(value, key)}
					{:else}
						<Tabs.Root value={Object.keys(value)[0]}>
							<Tabs.List variant="line">
								{#each Object.keys(value) as v (v)}
									<Tabs.Trigger value={v}>{v}</Tabs.Trigger>
								{/each}
							</Tabs.List>
							{#each Object.entries(value) as [k, v] (k)}
								<Tabs.Content value={k}>
									{@render RenderSample(v, k)}
								</Tabs.Content>
							{/each}
						</Tabs.Root>
					{/if}
				</Tabs.Content>
			{/each}
		</Tabs.Root>
	</div>
{/snippet}

{#snippet RenderSample(sample: Sample, key: string)}
	{#if typeof sample.code === 'function'}
		<sample.code />
	{:else}
		<CodeSnippet {...sample} />
	{/if}
{/snippet}
