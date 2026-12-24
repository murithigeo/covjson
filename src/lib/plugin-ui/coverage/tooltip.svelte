<script lang="ts" module>
	import { Tooltip, type ChartState } from 'layerchart';
	import type { Axis, Data } from '../types.js';
	import { CustomDate, isNull, isUndefined, type DataRow } from '#lib/core/index.js';
	import type { ComponentProps } from 'svelte';
	import { CoverageContext, getCovCtx } from './ctx.svelte.js';

	type TooltipItemProps = ComponentProps<typeof Tooltip.Item>;
	export interface TooltipProps {
		series: Axis | undefined;
		context: ChartState<DataRow>;
		/**
		 * The current active parameter
		 */
		active: string;
		labels: Partial<Record<string, string>> | undefined;
		container?: HTMLElement | string;
	}
</script>

<script lang="ts">
	let { active, context, series, labels, container: target }: TooltipProps = $props();

	const ctx = $derived(getCovCtx());
	let visibleSeries = $derived.by(() => {
		let keys: string[];
		if (context.series.highlightKey) keys = [context.series.highlightKey];
		else keys = context.series.visibleSeries.map(({ key }) => key);
		return keys.map((v) => Number(v));
	});
	let tooltip = $state<Array<DataRow>>([]);
	let resolvedTipData = $derived.by(() => {
		let _data: DataRow | null = context.tooltip.data;
		if (!_data) return [];
		if (!series) return [_data];

		const indices = ctx.axesSize
			.keys()
			.filter((k) => k !== series)
			.map((key) => [key, _data[key] ?? 0] as const)
			.toArray();
		return ctx.chartData
			.filter((d) => visibleSeries.map((d) => Number(d)).includes(d[series]!))
			.filter((d) => indices.every(([k, i]) => d[k] === i));
	});

	const setTooltip = (r: Data) => {
		tooltip = r;
		ctx.tooltip = r;
	};

	$effect(() => setTooltip(resolvedTipData));
	const valueAlign: TooltipItemProps['valueAlign'] = 'right';
	const classes = {
		label: 'text-xs',
		value: 'text-xs font-medium',
		color: 'rounded-none'
	} satisfies TooltipItemProps['classes'];

	let rows = $derived(
		tooltip.map((row) => {
			const rangeIds = [...ctx.rangeIds.entries()];
			// eslint-disable-next-line svelte/prefer-svelte-reactivity
			const header = new Map<string, Record<'label' | 'value', string | number>>();

			if (series) {
				let value = row[`${series}:val:tooltip`] as ReturnType<CoverageContext['resolve']>;
				if (value) {
					if (value instanceof CustomDate) value = value.value;
					if (Array.isArray(value)) value = JSON.stringify(value, null, 2);
					if (typeof value === 'string' || typeof value === 'number') {
						header.set(series, {
							label: labels?.[series] ?? series,
							value
						});
					} else {
						for (const k in value) {
							let val = value[k];
							header.set(k, {
								value: val,
								label: labels?.[k] ?? k
							});
						}
					}
				}
			}
			return {
				header,
				rows: rangeIds.map(([key, id]) => {
					const value = row[`${id}:parameter`];
					return {
						key,
						value,
						category: row[`${id}:cat`],
						get color() {
							const color = ctx.chartColor.get(key);
							let col: string | undefined = undefined;
							if (this.category) col = color?.[this.category];
							if (!col) col = ctx.defaultColor;
							return col;
						}
					};
				})
			};
		})
	);

	let header = $derived.by(() => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		let header = new Map<string, string>();
		const ref = tooltip.at(0);

		if (!ref) return header;
		const axes = ctx.axesSize
			.entries()
			.filter(([, size]) => size > 0)
			.filter(([an]) => an !== series)
			.toArray()
			.sort(([, a], [, b]) => a - b);
		for (const [axisName] of axes) {
			let resolve = ref[`${axisName}:val:tooltip`] as ReturnType<CoverageContext['resolve']>;
			if (!resolve) continue;
			if (resolve instanceof CustomDate) resolve = resolve.value;
			if (typeof resolve === 'string') {
				header.set(axisName, resolve);
				continue;
			}
			header = new Map([...header, ...Object.entries(resolve)]);
		}
		return header;
	});
</script>

<Tooltip.Root pointerEvents portal={{ target }} variant="none">
	<div
		class="grid min-w-36 items-start gap-1.5 rounded-none border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl"
	>
		<Tooltip.Header>
			<Tooltip.List class="w-full">
				{#each header as [key, value] (key)}
					<Tooltip.Item {valueAlign} {classes} label={labels?.[key] ?? key} {value} />
				{/each}
			</Tooltip.List>
		</Tooltip.Header>

		{#each rows as data, i (i)}
			<Tooltip.List>
				{#if data.header}
					{#each data.header as [k, { value, label }] (k)}
						<Tooltip.Item {label} {value} {classes} {valueAlign} />
					{/each}
				{/if}
				{#each data.rows as { key, category, value, color } (key)}
					<Tooltip.Item
						{valueAlign}
						classes={{
							...classes,
							value: classes.value.concat(active === key ? ' font-bold' : '')
						}}
						{color}
						{value}
					>
						{#snippet label()}
							<div class="flex flex-col">
								<p class="{classes.label} capitalize {active === key ? 'font-bold' : ''}">
									{key}
								</p>
								{#if !isUndefined(category) && !isNull(category)}
									<p class="text-muted-foreground">{category}</p>
								{/if}
							</div>
						{/snippet}
					</Tooltip.Item>
				{/each}
			</Tooltip.List>
			{#if i < tooltip.length - 1}
				<Tooltip.Separator />
			{/if}
		{/each}
	</div>
</Tooltip.Root>
