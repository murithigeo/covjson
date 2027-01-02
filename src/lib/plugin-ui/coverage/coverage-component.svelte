<script lang="ts" generics="D extends Domain=Domain">
	import DataView from './data-view.svelte';
	import { ChartColumnIcon, TableIcon, VariableIcon, GroupIcon } from '@lucide/svelte';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { ChartGroup } from 'layerchart';
	import type { Domain } from 'coveragejson';
	import { CoverageContext, setCovCtx } from './ctx.svelte.js';
	import { Coverage, isUndefined } from '#lib/core/index.js';
	import { makeIndicesReactive } from '../utils.svelte.js';
	import type { Accessor, CoverageProps, View } from './types.js';

	let sid = $props.id();
	let {
		data,
		colors,
		id = sid,
		axisNames,
		config,
		getPolygonLabel,
		labels = { title: { key: 'id' } },
		onIndicesChange,
		show = { parameters: true, parameterGroups: true },
		referencing,
		onRangeLoad
	}: CoverageProps<D> = $props();

	let coverage = $derived(getCoverage(data));

	function getCoverage(d: typeof data): Coverage<D> {
		let cov = '__' in d ? d : new Coverage(d);
		return makeIndicesReactive(cov);
	}

	const ctx = $derived(setCovCtx(new CoverageContext(coverage)));
	$effect(() => ctx.setConfig({ config, axisNames, coverage }));
	$effect(() => ctx.setColors(colors));
	$effect(() => {
		ctx.getPolygonLabel = getPolygonLabel;
	});
	$effect(() => ctx.setReferencing(referencing));
	let view = $state<View>('chart');
	// svelte-ignore state_referenced_locally
	let active = $state<string>([...coverage.rangeIds.keys()][0]);
	function getDescriptor(coverage: Coverage, accessor?: Accessor): string | undefined {
		if (!accessor) return undefined;
		let value: unknown;
		if ('key' in accessor) {
			const { key } = accessor;
			if (key in coverage) value = coverage[key as keyof Coverage];
			else value = coverage._properties[key];
		} else value = accessor.value;
		if (!isUndefined(value)) return String(value);
	}
	let title = $derived(getDescriptor(coverage, labels.title));
	let description = $derived(getDescriptor(coverage, labels.description));

	$effect(() => onIndicesChange?.(coverage, coverage.indices));
</script>

<Card.Root {id} class="w-full">
	<Card.Header>
		<Card.Title class="flex w-full items-center justify-between gap-3">
			{#if title}<p>{title}</p>{/if}
			<Badge variant="outline">{coverage.domain.domainType}</Badge>
		</Card.Title>
		{#if description}
			<Card.Description>{description}</Card.Description>
		{/if}
	</Card.Header>
	<Card.Content class="flex h-full flex-col space-y-2 overflow-y-auto">
		{#if !coverage.rangeIds.size}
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
						{#each ctx.rangeIds as [value] (value)}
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
						{#if show.parameters && coverage.parameters.has(active)}
							<Tabs.Trigger value="parameter"><VariableIcon /></Tabs.Trigger>
						{/if}
						{#if show.parameterGroups && coverage.parameterGroups.length && coverage.parameterGroups.find( (g) => g.members.has(active) )}
							<Tabs.Trigger value="parameter-group"><GroupIcon /></Tabs.Trigger>
						{/if}
					</Tabs.List>
				</Tabs.Root>
			</div>
			<Tabs.Root bind:value={active}>
				<ChartGroup>
					{#each ctx.rangeIds as [parameter] (parameter)}
						<Tabs.Content value={parameter}>
							<DataView bind:view {parameter} bind:active />
						</Tabs.Content>
					{/each}
				</ChartGroup>
			</Tabs.Root>
		{/if}
	</Card.Content>
</Card.Root>
