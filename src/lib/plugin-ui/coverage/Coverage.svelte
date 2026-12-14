<svelte:options customElement="covjson-coverage" />

<script lang="ts" module>
	// eslint-disable-next-line no-import-assign
	export type { CoverageProps } from '../types.js';
	// Show referencing info in footer
</script>

<script lang="ts" generics="D extends Domain=Domain">
	import DataView from './data-view.svelte';
	import { ChartColumnIcon, TableIcon, VariableIcon, GroupIcon } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import type { View, CoverageProps } from '../types.js';
	import { ChartGroup } from 'layerchart';
	import type { Domain } from 'coveragejson';
	import { CoverageContext, setCovCtx } from './ctx.svelte.js';
	import { Coverage } from '../../core/index.js';
	import JsonldContext from '../common/jsonld-context.svelte';
	import Css from '../css/css.svelte';
	import ParameterGroup from '../parameter-group.svelte';

	let {
		data,
		colors,
		id,
		axisNames,
		config,
		getPolygonLabel,
		labels = {},
		onIndicesChange,
		show = { parameters: true, parameterGroups: true },
		referencing
	}: CoverageProps<D> = $props();

	let coverage = $derived.by(() => {
		return '__' in data ? data : new Coverage(data);
	});

	const ctx = setCovCtx(new CoverageContext());
	$effect(() => ctx.setCoverage(coverage));
	$effect(() => ctx.setConfig({ config, axisNames, coverage }));
	$effect(() => ctx.setColors(colors));
	$effect(() => {
		ctx.getPolygonLabel = getPolygonLabel;
	});

	$effect(() => ctx.setReferencing(coverage.referencing ?? referencing));
	let view = $state<View>('chart');
	// svelte-ignore state_referenced_locally
	let active = $state<string>(coverage.rangeIds[0]);
	let title = $derived.by(() => {
		const { title } = labels;
		if (!title) return coverage.id || '';
		if ('value' in title) return title.value;
		const { key } = title;
		if (key in coverage) return coverage[key as keyof typeof coverage];
		return coverage._properties[key];
	});
	let description = $derived.by(() => {
		const { description } = labels;
		if (!description) return coverage.id || '';
		if ('value' in description) return description.value;
		const { key } = description;
		if (key in coverage) return coverage[key as keyof typeof coverage];
		return coverage._properties[key];
	});

	const emitIndicesChange = (indices: Map<string, number>) => {
		const host = $host();
		if (!host) return onIndicesChange?.(coverage, indices);
		const event = new CustomEvent<{ indices: typeof indices; coverage: Coverage }>(
			'IndicesChange',
			{ detail: { indices, coverage } }
		);
		host.dispatchEvent(event);
	};
	$effect(() => {
		const reference = ctx.tooltip.at(0);
		if (!reference) return;
		emitIndicesChange(coverage.indices);
	});
</script>

<Css host={$host()} />

<Card.Root {id}>
	<Card.Header>
		<Card.Title class="flex w-full items-center justify-between gap-3"
			>{#if title}<p>{title}</p>{/if}
			<Badge variant="outline">{coverage.domain.domainType}</Badge></Card.Title
		>
		{#if description}
			<Card.Description>{description}</Card.Description>
		{/if}
	</Card.Header>
	<Card.Content class="flex flex-col space-y-2">
		{#if !coverage.rangeIds.length}
			<span class="w-full content-center">Coverage has no ranges</span>
		{:else}
			<div class="flex w-full items-center justify-between gap-3">
				<Tabs.Root
					bind:value={
						() => active,
						(v) => {
							active = v;
							if (!coverage.parameters.has(v) && view === 'parameter') view = 'chart';
						}
					}
					orientation="horizontal"
					class="min-w-0 flex-1 overflow-hidden"
				>
					<Tabs.List
						variant="line"
						class="flex w-full max-w-full min-w-0 scrollbar-thin justify-start gap-2 overflow-x-auto overflow-y-hidden"
					>
						{#if show.parameterGroups && coverage.parameterGroups.length}
							<Tabs.Trigger
								value="parameter-group"
								disabled={!coverage.parameterGroups.length || !show.parameterGroups}
								><GroupIcon /></Tabs.Trigger
							>
						{/if}
						{#each ctx.rangeIds as value (value)}
							<Tabs.Trigger {value} class="flex-none shrink-0 whitespace-nowrap">
								{value}
							</Tabs.Trigger>
						{/each}
					</Tabs.List>
				</Tabs.Root>

				<Tabs.Root bind:value={view} class="shrink-0">
					<Tabs.List class="flex">
						<Tabs.Trigger value="chart"><ChartColumnIcon /></Tabs.Trigger>
						<Tabs.Trigger value="table"><TableIcon /></Tabs.Trigger>

						<Tabs.Trigger
							value="parameter"
							disabled={!show.parameters || !coverage.parameters.has(active)}
							><VariableIcon /></Tabs.Trigger
						>
					</Tabs.List>
				</Tabs.Root>
			</div>
			<Tabs.Root bind:value={active}>
				<ChartGroup>
					{#each ctx.rangeIds as parameter (parameter)}
						<Tabs.Content value={parameter}>
							<DataView bind:view {parameter} />
						</Tabs.Content>
					{/each}
				</ChartGroup>
				<Tabs.Content value="parameter-group">
					<div>
						{#each coverage.parameterGroups as data, i (i)}
							<ParameterGroup
								{data}
								onMemberClick={(id) => {
									active = id;
									if (coverage.parameters.has(view) && show.parameters) view = 'chart';
								}}
							/>
						{/each}
					</div>
				</Tabs.Content>
			</Tabs.Root>
		{/if}
	</Card.Content>
	<Card.Footer class="flex flex-col">
		<JsonldContext context={coverage['@context']} />
	</Card.Footer>
</Card.Root>
