<script lang="ts" module>
	import { CustomDate, type DataRow, getFlatKey, isUndefined } from '#lib/core/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { defaultChartPadding, LineChart, type LineChartProps } from 'layerchart';
	import * as Chart from '#lib/components/ui/chart/index.js';
	import type { ChartDimension, DataViewProps } from '../types.js';
	import Range from '#lib/plugin-ui/range.svelte';
	import Tooltip from './tooltip.svelte';
	import { scaleOrdinal } from 'd3-scale';
	import Parameter from '../parameter/parameter.svelte';
	import { getCovCtx } from './ctx.svelte.js';
	import { AxisLabels } from './constants';
</script>

<script lang="ts">
	let { view = $bindable(), parameter: key }: DataViewProps = $props();

	const ctx = $derived(getCovCtx());
	let series = $derived(ctx.config.get('series'));
	let parameter = $derived(ctx.coverage?.parameters.get(key));
	let categories = $derived(parameter?.observedProperty.categories);
	let categoric = $derived(!isUndefined(categories));
	let stats = $derived(ctx.stats.get(key));
	let stringy = $derived(stats?.['data-type'] === 'string');

	let color = $derived(ctx.chartColor.get(key));
	let totalSize = $derived(stats?.totalSize);
	let config = $derived(ctx.config);
	let _key = $derived(getFlatKey(key));
	const resolve = (dim: ChartDimension, d: DataRow) => {
		const axis = config.get(dim);
		if (!axis) return undefined;
		return ctx.resolve(axis, d[axis] ?? 0, true);
	};

	function getChartSeries(data: DataRow[]): LineChartProps<DataRow>['series'] {
		if (!series) {
			return [
				{
					key: _key,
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
			let val = ctx.resolve(series, idx, true) as string | CustomDate;
			if (val instanceof CustomDate) val = val.value;
			return `${ctx.coverage?.referencing?.csAxes.get(series)?.name.query()?.value || series}=${val}`;
		};
		return seriesIdx.map((idx) => ({
			data: bySeries[idx] || [],
			key: String(idx),
			label: getLabel(idx),
			color: color?.default
		}));
	}

	let chartSeries = $derived(getChartSeries(ctx.chartData));
	let axisLabels = $derived.by(() => {
		const entries = ctx.referencing?.csAxes
			.entries()
			.map(([k, v]) => [k, v.name.query()?.value ?? k] as const);
		if (!entries) return undefined;
		return Object.fromEntries(entries);
	});

	let data = $derived([...ctx.data.values()]);
</script>

<Tabs.Root bind:value={view}>
	<Tabs.Content value="table">
		<Range
			{data}
			{key}
			{categoric}
			{totalSize}
			resolver={(an, i) => ctx.resolve(an, i, false)}
			labels={axisLabels}
			axesSize={Object.fromEntries(ctx.axesSize.entries())}
		/>
	</Tabs.Content>
	<Tabs.Content value="chart">
		{#if !stringy}
			<Chart.Container config={{}} class="border" id="chart-container">
				<LineChart
					series={chartSeries}
					x={(d) => resolve('x', d)}
					fx={(d) => resolve('fx', d)}
					fy={(d) => resolve('fy', d)}
					y={_key}
					yNice
					brush
					rule
					grid
					transform={{ mode: 'domain', axis: 'both' }}
					tooltipContext={{ mode: 'bisect-x' }}
					points={{ r: 4 }}
					highlight={{ lines: { stroke: 'stroke-4' }, points: { r: 6 }, axis: 'both' }}
					padding={defaultChartPadding({ legend: true })}
					c="{_key}:cat"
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
								let label: string = AxisLabels[x];

								const csAxis = ctx.referencing?.csAxes.get(x);
								if (!csAxis) return label;

								const name = csAxis.name.query()?.value;
								if (name) label = name;
								const unit = csAxis.unit.symbol?.value;
								if (!unit) return name;
								return `${label} (${unit})`;
							}
						},
						yAxis: {
							get label() {
								const prefix = 'value';
								const suffix = parameter?.unit?.symbol?.value;
								if (suffix) return `${prefix}(${suffix})`;
								return prefix;
							},
							labelProps: {
								dx: -0.6,
								class: 'font-medium'
							}
						}
					}}
				>
					{#snippet tooltip({ context })}
						<Tooltip {context} active={key} {series} />
					{/snippet}
				</LineChart>
			</Chart.Container>
		{:else}
			<Range
				{data}
				{key}
				{categoric}
				{totalSize}
				resolver={(an, i) => ctx.resolve(an, i, false)}
				labels={axisLabels}
				axesSize={Object.fromEntries(ctx.axesSize.entries())}
			/>
		{/if}
	</Tabs.Content>
	{#if parameter}
		<Tabs.Content value="parameter">
			<Parameter data={parameter} {stats} {color} showTitle={false} {key} />
		</Tabs.Content>
	{/if}
</Tabs.Root>
