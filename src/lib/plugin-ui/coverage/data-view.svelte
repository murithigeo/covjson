<script lang="ts" module>
	import { CustomDate, type DataRow, getFlatKey, isUndefined } from '#lib/core/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { defaultChartPadding, LineChart, type LineChartProps } from 'layerchart';
	import * as Chart from '#lib/components/ui/chart/index.js';
	import type { ChartDimension, View } from '../types.js';
	import Range from '#lib/plugin-ui/range.svelte';
	import Tooltip from './tooltip.svelte';
	import { scaleOrdinal } from 'd3-scale';
	import Parameter from '../parameter/parameter.svelte';
	import { CoverageContext, getCovCtx } from './ctx.svelte.js';
	import { AxisLabels } from './constants';
	import ParameterGroup from '../parameter-group.svelte';
	import { Separator } from '#lib/components/ui/separator/index.ts';

	export interface DataViewProps {
		view: View;
		/**
		 * The current active parameter
		 */
		active: string;
		/**
		 * The id of this data view
		 */
		parameter: string;
	}
</script>

<script lang="ts">
	let { view = $bindable(), parameter: key, active = $bindable() }: DataViewProps = $props();

	const ctx = $derived(getCovCtx());
	let series = $derived(ctx.config.get('series'));
	let parameter = $derived(ctx.coverage?.parameters.get(key));
	let categories = $derived(parameter?.observedProperty.categories);
	let categoric = $derived(!isUndefined(categories));
	let stats = $derived(ctx.stats.get(key));
	let stringy = $derived(stats?.['data-type'] === 'string');
	let pGroups = $derived(ctx.coverage?.parameterGroups.filter((d) => d.members.has(key)));
	let color = $derived(ctx.chartColor.get(key));
	let totalSize = $derived(stats?.totalSize);
	let flatKey = $derived(getFlatKey(key));
	let referencing = $derived(ctx.referencing);

	// let isProjected=$derived(referencing?.find(d=>d.system.type==="ProjectedCRS"))
	let labels = $derived.by(() => {
		const entries = referencing?.csAxes
			.entries()
			.map(([k, v]) => [k, v.name.query()?.value ?? k] as const);
		if (!entries) return undefined;
		return Object.fromEntries(entries);
	});

	function getChartSeries(
		data: DataRow[],
		labels: Record<string, string> | undefined
	): LineChartProps<DataRow>['series'] {
		if (!series) {
			return [
				{
					key: flatKey,
					label: parameter?.label.query()?.value || key,
					color: color?.default,
					data
				}
			];
		}
		// props.legend = true; // Disable because in composite, it is [object Object]
		const seriesIdx = ctx.axisNames.get(series)?.keys().toArray() || [];

		const bySeries = Object.groupBy(data, (i) => i[series]!);
		const getLabel = (idx: number) => {
			let val = ctx.resolve(series, idx, { format: false, chart: true }) as string | CustomDate;
			if (val instanceof CustomDate) val = val.value;
			return `${labels?.[series] || series}=${val}`;
		};
		return seriesIdx.map((idx) => ({
			data: bySeries[idx] || [],
			key: idx.toString(),
			label: getLabel(idx),
			color: color?.default
		}));
	}

	let chartSeries = $derived(getChartSeries(ctx.chartData, labels));
	const getDim = (config: typeof ctx.config, dimension: ChartDimension) => {
		const dim = config.get(dimension);
		if (!dim) return undefined;
		return `${dim}:val:chart`;
	};
	let x = $derived(getDim(ctx.config, 'x'));
	let fx = $derived(getDim(ctx.config, 'fx'));
	let fy = $derived(getDim(ctx.config, 'fy'));

	const data = $derived([...ctx.data.values()]);

	function resolver(d: DataRow, axisName: string) {
		return d[`${axisName}:val:tooltip`] as ReturnType<CoverageContext['resolve']>;
	}
</script>

<Tabs.Root bind:value={view}>
	<Tabs.Content value="table">
		<Range
			{data}
			{key}
			{categoric}
			{totalSize}
			{labels}
			{flatKey}
			resolver={(d, an) => resolver(d, an)}
			axesSize={Object.fromEntries(ctx.axesSize.entries())}
		/>
	</Tabs.Content>
	<Tabs.Content value="chart">
		{#if !stringy}
			<Chart.Container config={{}} class="border" id="chart-container">
				<LineChart
					series={chartSeries}
					{x}
					{fy}
					{fx}
					y={flatKey}
					yNice
					brush
					transform={{ mode: 'domain', axis: 'both' }}
					tooltipContext={{ mode: 'bisect-x' }}
					points={{ r: 4 }}
					highlight={{ lines: { stroke: 'stroke-4' }, points: { r: 6 }, axis: 'both' }}
					padding={defaultChartPadding({ legend: true, left: 50, right: 24, top: 24 })}
					c="{flatKey}:cat"
					cScale={scaleOrdinal()}
					cRange={[...(categories?.map(({ id }) => color?.[id]) || []), color?.default].map((v) =>
						isUndefined(v) ? ctx.defaultColor : v
					)}
					cDomain={[...(categories?.map(({ id }) => id) || []), null]}
					props={{
						xAxis: {
							get label() {
								let x = ctx.config.get('x');
								if (!x) return undefined;
								let prefix = labels?.[x];
								if (!prefix) prefix = AxisLabels?.[x];

								let suffix = referencing?.csAxes?.get(x)?.unit.symbol?.value;
								if (!suffix) return prefix;
								return `${prefix} (${suffix})`;
							},
							rule: true
						},
						yAxis: {
							get label() {
								const prefix = 'value';
								const suffix = parameter?.unit?.symbol?.value;
								if (suffix) return `${prefix}(${suffix})`;
								return prefix;
							},
							labelProps: {
								dx: 12,
								class: 'font-medium'
							},
							rule: true
						}
					}}
				>
					{#snippet tooltip({ context })}
						<Tooltip {context} active={key} {series} {labels} />
					{/snippet}
				</LineChart>
			</Chart.Container>
		{:else}
			<Range
				{data}
				{key}
				{categoric}
				{totalSize}
				{labels}
				resolver={(d, an) => resolver(d, an)}
				axesSize={Object.fromEntries(ctx.axesSize.entries())}
				{flatKey}
			/>
		{/if}
	</Tabs.Content>
	{#if parameter}
		<Tabs.Content value="parameter">
			<Parameter data={parameter} {stats} {color} showTitle={false} {key} />
		</Tabs.Content>
	{/if}
	{#if pGroups && pGroups.length}
		<Tabs.Content value="parameter-group" class="flex flex-col gap-2">
			{#each pGroups as data, i (i)}
				<ParameterGroup
					{data}
					onMemberClick={(id) => {
						if (!ctx.coverage?.ranges.has(id)) return;
						const paramExists = ctx.coverage.parameters.get(id);
						view = paramExists ? 'parameter' : 'chart';
						active = id;
					}}
				/>
				<Separator orientation="horizontal" />
			{/each}
		</Tabs.Content>
	{/if}
</Tabs.Root>
