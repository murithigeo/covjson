<script lang="ts">
	import { Tooltip } from 'layerchart';
	import type { Data, TooltipProps, Axis } from '../types.js';
	import { CustomDate, isUndefined, type DataRow } from '#lib/core/index.js';
	import type { ComponentProps } from 'svelte';
	import { getCovCtx } from './ctx.svelte.js';
	import { SvelteMap } from 'svelte/reactivity';

	type TooltipItemProps = ComponentProps<typeof Tooltip.Item>;
	let { active, context, series }: TooltipProps = $props();

	const ctx = getCovCtx();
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

	let rows = $derived.by(() => {
		return tooltip.map((row) => {
			let header: { label: string; value: unknown } | undefined = undefined;
			if (series) {
				let value = ctx.resolve(series, row[series]!, true);
				if (value instanceof CustomDate) value = value.value;
				header = {
					value,
					label: ctx.coverage?.referencing?.csAxes.get(series)?.name.query()?.value ?? series
				};
			}
			return {
				header,
				rows: [...ctx.rangeIds].map((key) => {
					const value = ctx.format(key, row[key]);
					return {
						key,
						value,
						category: row[`${key}:cat`],
						get color() {
							const color = ctx.colors.get(key)!;
							return (this.category && color[this.category]) || color.default;
						}
					};
				})
			};
		});
	});

	let header = $derived.by(() => {
		const header = new SvelteMap<string, string>();
		const ref = tooltip.at(0);

		if (!ref) return header;
		const axes = ctx.axesSize
			.entries()
			.filter(([, size]) => size > 0)
			.filter(([an]) => an !== series)
			.toArray()
			.sort(([, a], [, b]) => a - b);
		for (const [axisName] of axes) {
			let resolve = ctx.resolve(axisName, ref[axisName as Axis] ?? 0, true);
			if (!resolve) continue;
			if (resolve instanceof CustomDate) resolve = resolve.value;
			if (typeof resolve === 'string') {
				header.set(axisName, resolve);
				continue;
			}
			for (const [k, v] of Object.entries(resolve)) {
				header.set(k, v instanceof CustomDate ? v.value : v);
			}
		}
		return header;
	});
</script>

{#if tooltip.length}
	<Tooltip.Root pointerEvents portal={false} class="rounded-none">
		<Tooltip.Header>
			<Tooltip.List class="w-full">
				{#each header as [key, value] (key)}
					<Tooltip.Item
						{valueAlign}
						{classes}
						label={ctx.coverage?.referencing?.csAxes.get(key)?.name.query()?.value ?? key}
						{value}
					/>
				{/each}
			</Tooltip.List>
		</Tooltip.Header>
		{#each rows as data, i (i)}
			<Tooltip.List
				>{#if data.header}
					<Tooltip.Item
						{valueAlign}
						{classes}
						label={data.header.label}
						value={data.header.value}
					/>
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
								{#if !isUndefined(category)}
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
	</Tooltip.Root>
{/if}
