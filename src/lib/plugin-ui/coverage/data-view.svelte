<script lang="ts" module>
	import { CustomDate, type DataRow, isNull, isUndefined } from '#lib/core/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import * as Tabs from '#lib/components/ui/tabs/index.js';
	import { defaultChartPadding, LineChart, Spline, type LineChartProps } from 'layerchart';
	import * as Chart from '#lib/components/ui/chart/index.js';
	import type { ChartDimension, DataViewProps } from '../types.js';
	import Table from './table.svelte';
	import Tooltip from './tooltip.svelte';
	import { scaleOrdinal } from 'd3-scale';
	import Parameter from '../Parameter.svelte';
	import { getCovCtx } from './ctx.svelte.js';

	const padding = 24;

	const _chartProps: LineChartProps<DataRow> = {
		transform: { mode: 'domain', axis: 'both' },
		brush: true,
		yNice: true,
		highlight: { lines: { stroke: 'stroke-2' }, points: { r: 6 }, axis: 'both' },
		points: { r: 4 },
		padding: defaultChartPadding({
			top: padding,
			legend: true,
			left: padding + 2,
			right: padding
		}),
		props: {
			highlight: {
				lines: true,
				points: true
			}
		}
	};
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

	let color = $derived(ctx.colors.get(key)!);
	let totalSize = $derived(stats?.totalSize);
	let config = $derived(ctx.config);
	const resolve = (dim: ChartDimension, d: DataRow) => {
		const axis = config.get(dim);
		return axis && ctx.resolve(axis, d[axis] ?? 0, true);
	};

	let data = $derived(ctx.chartData);
	let xLabel = $derived.by(() => {
		const x = ctx.config.get('x');
		if (!x) return undefined;
		if (x === 'composite') return 'Node/Datetime';

		const csAxis = ctx.coverage?.referencing?.csAxes.get(x);
		if (!csAxis) return x;
		return csAxis.name.query()?.value || x;
	});

	let chartProps = $derived.by(() => {
		const props = {
			..._chartProps
		};
		// props.y = key;
		props.x = (d) => resolve('x', d);
		props.fx = (d) => resolve('fx', d);
		props.fy = (d) => resolve('fy', d);
		props.yPadding = [4, 5];
		props.props = {
			yAxis: {
				format: {
					type: 'metric',
					options: {
						notation: 'scientific'
					}
				}
			}
		};

		props.props.xAxis = { label: xLabel };
		props.props.yAxis = {
			get label() {
				let label = 'value';
				if (parameter?.unit?.symbol?.value) label += `(${parameter.unit.symbol.value})`;
				return label;
			},
			labelProps: {
				dx: -0.6,
				class: 'font-medium'
			}
		};

		if (categories && Object.keys(color).length > 1) {
			props.c = `${key}:cat`;
			props.cScale = scaleOrdinal();
			props.cRange = [
				...categories.map(({ id }) => color[id] || color.default),
				color.default
			].filter((v) => !isUndefined(v));
			props.cDomain = [...categories.map(({ id }) => id), ''];
		}

		props.series = [
			{
				key,
				label: parameter?.label.query()?.value || key,
				color: color.default,
				data,
				value: key
			}
		];
		if (series) {
			props.legend = true;
			const seriesIdx = ctx.axisNames.get(series)?.keys().toArray() || [];

			const bySeries = Object.groupBy(data, (i) => i[series]!);
			const getLabel = (idx: number) => {
				let val = ctx.resolve(series, idx, true) as string | CustomDate;
				if (val instanceof CustomDate) val = val.value;
				return `${ctx.coverage?.referencing?.csAxes.get(series)?.name.query()?.value || series}=${val}`;
			};
			props.series = seriesIdx.map((idx) => ({
				data: bySeries[idx] || [],
				key: String(idx),
				label: getLabel(idx),
				color: color.default,
				value: key
			}));
		}

		return props;
	});

	let cache = $derived([...ctx.data.values()]);
</script>

<Card.Root>
	<Card.Content>
		<Tabs.Root bind:value={view}>
			<Tabs.Content value="table">
				<Table data={cache} {key} {categoric} {totalSize} {stats} />
			</Tabs.Content>
			<Tabs.Content value="chart">
				{#if !stringy}
					<Chart.Container config={{}}>
						<LineChart {...chartProps}>
							{#snippet tooltip({ context })}
								<Tooltip {context} active={key} {series} />
							{/snippet}
							{#snippet belowMarks({ context })}
								{#each context.series.visibleSeries as s (s.key)}
									<Spline
										data={s.data?.filter((d) => !isNull(d[key]))}
										class="stroke-2 [stroke-dasharray:3,3]"
										stroke={s.color}
									/>
								{/each}
							{/snippet}
						</LineChart>
					</Chart.Container>
				{:else}
					<Table data={cache} {key} {categoric} {totalSize} {stats} />
				{/if}
			</Tabs.Content>
			{#if parameter}
				<Tabs.Content value="parameter">
					<Parameter {parameter} {stats} {color} showTitle={false} />
				</Tabs.Content>
			{/if}
		</Tabs.Root>
	</Card.Content>
</Card.Root>
