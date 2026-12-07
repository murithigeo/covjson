<svelte:options customElement="covjson-range" />

<script lang="ts" module>
	export type { RangeProps };
</script>

<script lang="ts">
	import Css from './css.svelte';
	import * as Table from '#lib/components/ui/table/index.js';
	import {
		cartesianProduct,
		CustomDate,
		getFlatKey,
		isNull,
		isUndefined,
		Range,
		type DataRow
	} from '#lib/core/index.js';
	import type { NdArray } from 'coveragejson';
	import type { Axis, Data } from './types.js';

	interface RangeProps {
		data: Range | ReturnType<Range['toJSON']> | NdArray | DataRow[];
		axesSize?: Record<string, number>;
		resolver?: (
			axisName: string,
			index: number
		) => string | CustomDate | Record<string, string> | undefined;
		/**
		 * Check for a `${key}:cat` on each row
		 */
		categoric?: boolean;
		key: string;
		totalSize?: number;
		labels?: Partial<Record<string, string | undefined>>;
	}
	let {
		data: d,
		key,
		categoric,
		resolver = (_, i) => i.toString(),
		axesSize: an,
		totalSize: ts,
		labels
	}: RangeProps = $props();

	let range = $derived.by<Range | undefined>(() => {
		if (Array.isArray(d)) return undefined;
		if ('__' in d) return d;
		return new Range(d);
	});
	let cache = $state<DataRow[]>([]);

	$effect(() => {
		if (!Array.isArray(d)) return;
		cache = d;
	});
	let totalSize = $derived.by<number>(() => {
		if (!isUndefined(ts)) return ts;
		if (Array.isArray(d)) return 0;
		if (range) return range.totalSize;
		return 0;
	});
	let axesSize = $derived.by(() => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		let axesSize = new Map<string, number>();
		if (an) Object.keys(an).forEach((key) => axesSize.set(key, an[key]));
		else if (range) range.axisNames.forEach((key, i) => axesSize.set(key, range.shape[i]));

		return axesSize
			.entries()
			.filter(([, size]) => size > 0)
			.toArray();
	});

	const tabularResolve = (an: string, idx: number) => {
		let value = resolver(an, idx);
		if (value instanceof CustomDate) value = value.value;
		if (typeof value === 'string' || !value) return value;
		if (!Array.isArray(value)) value = Object.values(value);
		return JSON.stringify(value, null, 2);
	};
	// Load everything if it is a direct range
	async function loadEverything(range: Range): Promise<DataRow[]> {
		range.options.eagerLoad = true;
		const arrs = axesSize.map(([, max]) => [...Array(max).keys()]);
		const indices = cartesianProduct(...arrs).map((idx) =>
			Object.fromEntries(idx.map((val, i) => [axesSize[i][0], val] as const))
		);
		return await Promise.all(indices.map(async (idx) => ({ ...idx, [key]: await range.get(idx) })));
	}
	$effect(() => {
		if (!range) return;
		loadEverything(range).then((rows) => (cache = rows));
	});
</script>

<Css host={$host()} />
<Table.Root class="table-auto">
	<Table.Caption>
		Tabulated {key} data. {cache.length}/{totalSize ?? '--'} values loaded
	</Table.Caption>

	<Table.Header>
		<Table.Row>
			{#each axesSize as [axisName] (axisName)}
				<Table.Head class="border">{labels?.[axisName] ?? axisName}</Table.Head>
			{/each}
			<Table.Head class="border">value</Table.Head>
			{#if categoric}
				<Table.Head class="border">category</Table.Head>
			{/if}
		</Table.Row>
	</Table.Header>

	<Table.Body>
		<!-- 
          Recursive snippet that drills down through axesSize 
          depth: Current axis index
          currentRows: The filtered subset of data up to this point
          inheritedCells: Parent grouping cells waiting to be rendered on the first row
        -->

		{@render renderAxis({
			depth: 0,
			currentRows: cache,
			inheritedCells: []
		})}
	</Table.Body>
	<Table.Footer>
		{#if cache.length}
			<Table.Row>
				{#each axesSize as [axisName] (axisName)}
					<Table.Head class="border">{axisName}</Table.Head>
				{/each}
				<Table.Head class="border">value</Table.Head>
				{#if categoric}
					<Table.Head class="border">category</Table.Head>
				{/if}
			</Table.Row>
		{/if}
	</Table.Footer>
</Table.Root>

<!-- Add copy button where user can copy as GeoJSON geometry -->
{#snippet renderAxis({
	depth,
	currentRows,
	inheritedCells
}: {
	depth: number;
	currentRows: Data;
	inheritedCells: {
		/**
		 * Current axis index
		 */
		index: number;
		/**
		 * The rowspan of the axis name index
		 */
		rowspan: number;
		axisName: Axis | string;
	}[];
})}
	{@const [axisName, max] = axesSize[depth]}
	{@const isLastAxis = depth === axesSize.length - 1}

	<!-- Only iterate over indices ('ani') that actually exist in the remaining data -->
	{@const validIndices = [...Array(max).keys()].filter((ani) =>
		currentRows.some((r) => r[axisName] === ani)
	)}

	{#each validIndices as ani, index (ani)}
		<!-- Filter data for this specific axis value -->
		{@const matchedRows = currentRows.filter((r) => r[axisName] === ani)}

		<!-- Create the cell for the current level -->
		{@const currentCell:(typeof inheritedCells)[0] = { axisName, index: ani, rowspan: matchedRows.length }}

		<!-- CRITICAL: Only pass the inherited rowspans down to the VERY FIRST child group (index === 0).
		 	Subsequent groups in this loop just render their own cell. -->
		{@const cellsToRender = index === 0 ? [...inheritedCells, currentCell] : [currentCell]}

		{#if isLastAxis}
			<!-- We hit the innermost axis. Now we actually render the Table.Rows -->
			{#each matchedRows as row, rowIndex (rowIndex)}
				<Table.Row>
					<!-- Render the accumulated rowspans ONLY on the first row of this deepest group -->
					{#if rowIndex === 0}
						{#each cellsToRender as cell, index (index)}
							<Table.Cell
								rowspan={cell.rowspan}
								class="border align-middle break-all whitespace-normal"
							>
								{tabularResolve(cell.axisName, cell.index)}
							</Table.Cell>
						{/each}
					{/if}

					{@const { [getFlatKey(key)]: value, [getFlatKey(key) + ':cat']: category } = row}
					<!-- Render the leaf row values -->
					<Table.Cell class="border break-all whitespace-normal"
						>{isNull(value) ? 'null' : isUndefined(value) ? 'null' : value}</Table.Cell
					>
					{#if categoric}
						<Table.Cell class="border break-all whitespace-normal">{category}</Table.Cell>
					{/if}
				</Table.Row>
			{/each}
		{:else}
			<!-- Not the last axis yet. Recurse deeper! -->
			{@render renderAxis({
				depth: depth + 1,
				currentRows: matchedRows,
				inheritedCells: cellsToRender
			})}
		{/if}
	{/each}
{/snippet}
