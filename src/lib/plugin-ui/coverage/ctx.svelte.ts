import type { Coverage } from '#lib/core/coverage.ts';
import { getContext, hasContext, onDestroy, setContext } from 'svelte';
import type {
	Axis,
	ChartDimension,
	Colors,
	CoverageProps,
	Formatters,
	ParameterColor,
	RangeStatistics
} from '../types';
import {
	axisOptionsToList,
	cartesianProduct,
	CustomDate,
	type DataRow,
	getFlatKey,
	isNull,
	isUndefined,
	minMax,
	Range
} from '#lib/core/index.ts';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { getCollectionCtx, hasCollectionCtx } from '../collection/ctx.svelte';

export class CoverageContext {
	collectionCtx = $derived(hasCollectionCtx() ? getCollectionCtx() : undefined);
	coverage = $state<Coverage>();
	formatters?: Formatters;
	indices = $derived(new SvelteMap(this.coverage?.indices));
	selected = new SvelteSet<string>();
	rangeIds = $derived(this.coverage?.rangeIds.filter((id) => this.selected.has(id)) || []);
	flatRangeIds = $derived(this.rangeIds.map((k) => getFlatKey(k)));
	config = new SvelteMap<ChartDimension, Axis>();
	axisNames = new SvelteMap<string, SvelteSet<number>>();
	axesSize = $derived(new SvelteMap<string, number>(this.coverage?.axesSize));
	stats = new SvelteMap<string, RangeStatistics>();
	colors = new SvelteMap<string, ParameterColor>();
	tooltip = $state<Array<DataRow>>([]);
	data = new SvelteMap<ReturnType<typeof this.buildDataKey>, DataRow>();
	referencing = $derived(this.coverage?.referencing ?? this.collectionCtx?.collection?.referencing);
	chartData = $derived.by(() => {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const config = new Set(this.config.values());
		const axisNames = this.axesSize.keys().toArray() as Axis[];
		const indices = axisNames.map((an) => {
			let set = new SvelteSet<number>();
			if (!config.has(an)) set.add(this.indices.get(an) ?? 0);
			else if (this.axisNames.has(an)) set = this.axisNames.get(an)!;
			else set = new SvelteSet(axisOptionsToList(this.axesSize.get(an)));

			return [...set];
		});
		return cartesianProduct(...indices)
			.map((idx) => this.buildDataKey(idx.reduce((l, r, i) => ({ ...l, [axisNames[i]]: r }), {})))
			.map((key) => this.data.get(key))
			.filter((v) => !isUndefined(v));
	});
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	resolutionCache = new Map<string, ReturnType<Coverage['resolveAxisIndex']>>();
	constructor() {
		$effect(() => {
			this.coverage?.ranges.forEach((val, key) => {
				if (val.type === 'TiledNdArray') return; // handled by callback
				if (this.stats.has(key)) return; // Nothing changed so return;
				this.updateRangeStats(key, val);
			});
		});

		$effect(() => {
			const controller = new AbortController();
			this.coverage
				?.query(this.coverage.indices, {
					axisNames: this.axisNames,
					ranges: this.coverage.rangeIds,
					cb: (name, range) => this.updateRangeStats(name, range),
					signal: controller.signal
				})
				.then((rows) => this.updateCache(rows));
		});
		$effect(() => {
			for (const rangeId of this.rangeIds) {
				if (this.colors.has(rangeId)) continue;
				this.colors.set(rangeId, { default: getRandomColor() });
			}
		});
		onDestroy(() => {
			this.coverage = undefined;
			this.axisNames.clear();
			this.config.clear();
			this.data.clear();
			this.stats.clear();
			this.tooltip = [];
			this.colors.clear();
			this.selected.clear();
			this.resolutionCache.clear();
		});
	}

	resolve(axisName: Axis | string, idx: number, chart: boolean) {
		const value = this.coverage?.resolveAxisIndex(axisName, idx);
		if (Array.isArray(value)) {
			return this.formatters?.polygonName?.(idx, value) || JSON.stringify(value, null, 2);
		}
		if (chart) {
			if (typeof value === 'string' && axisName === 't') return new CustomDate(value);
			if (typeof value === 'object' && value.t) return new CustomDate(value.t);
		}
		return value;
	}

	defaultAxesConfigs(coverage: Coverage): Required<Pick<CoverageProps, 'axisNames' | 'config'>> {
		const config: CoverageProps['config'] = {};
		const axisNames: CoverageProps['axisNames'] = {};
		const axesSize = coverage.axesSize;
		const setDimension = (dim: ChartDimension, axis: Axis) => {
			const size = axesSize.get(axis);
			if (!size) return { setDimension };
			config[dim] = axis;
			axisNames[axis] = true;
			return { setDimension };
		};
		const { z, t } = Object.fromEntries(this.axesSize || []);
		switch (this.coverage?.domainType) {
			case 'Grid':
				if (t) {
					setDimension('x', 't');
					if (z) setDimension('series', 'z');
				} else if (z) {
					setDimension('x', 'z');
				}

				break;
			case 'Section':
				setDimension('x', 'z').setDimension('series', 'composite');
				break;
			case 'Trajectory':
				setDimension('x', 'composite').setDimension('series', 'z');
				break;
			case 'VerticalProfile':
				setDimension('x', 'z');
				break;
			case 'MultiPolygonSeries':
			case 'PolygonSeries':
			case 'MultiPointSeries':
			case 'PointSeries':
				setDimension('x', 't');
				if (this.coverage.domainType !== 'PointSeries') setDimension('series', 'composite');
				break;
			case 'MultiPolygon':
			case 'Polygon':
				setDimension('x', (t && 't') || (z && 'z') || 'composite');
				break;
			case 'Point':
				setDimension('x', (t && 't') || 'z');
				break;
			case 'MultiPoint':
				setDimension('x', (t && 't') || 'composite');
		}
		return { axisNames, config };
	}
	updateRangeStats(id: string, range: Range) {
		if (range.dataType === 'string') {
			if (!this.stats.has(id))
				this.stats.set(id, {
					'data-type': range.dataType,
					median: calculateMedian([
						...range.values
							.map((v) => (isNull(v) ? '' : v))
							.sort((a, b) => a.toString().localeCompare(b.toLocaleString()))
					]),
					totalSize: range.totalSize
				});
			return;
		}
		const stats: RangeStatistics = {
			'data-type': range.dataType,
			totalSize: range.totalSize
		};
		const values = range.values as Array<number | null>;
		[stats.min, stats.max] = minMax(values);
		stats.frequency = this.coverage?.parameters.get(id)?.bin(values);
		const vals = [...values].map((v) => (isNull(v) ? 0 : v)).sort((a, b) => a - b);
		stats.mean = vals.reduce((l, r) => l + r) / range.totalSize;
		stats.median = calculateMedian([...vals]);

		this.stats.set(id, stats);
	}
	buildDataKey(indices: Map<string, number> | DataRow) {
		if (indices instanceof Map) indices = Object.fromEntries(indices);
		return this.axesSize
			.entries()
			.map(([an]) => [an, indices[an] ?? 0].join('='))
			.toArray()
			.join('|');
	}

	updateCache(rows: DataRow[]) {
		for (const row of rows) {
			const key = this.buildDataKey(row);
			let record = this.data.get(key);
			if (record) continue;
			record = row;
			for (const id of this.flatRangeIds) {
				const value = record[id];
				const parameter = this.coverage?.parameters.get(id);
				if (parameter && parameter.categoryEncoding) {
					record[id + ':cat'] = isNull(value) ? '' : (parameter.getCategory(value)?.id ?? '');
				}
			}

			this.data.set(key, record);
		}
	}
	updateColor(id: string, colors?: ParameterColor) {
		if (!colors) colors = { default: getRandomColor() };
		this.colors.set(id, { ...colors, ...(this.colors.get(id) || {}) });
	}
	setConfig(opts: Pick<CoverageProps, 'axisNames' | 'config'> & { coverage: Coverage }) {
		const defaults = this.defaultAxesConfigs(opts.coverage);
		opts.axisNames = opts.axisNames || defaults.axisNames;
		opts.config = opts.config || defaults.config;

		for (const [k, v] of Object.entries(opts.config)) {
			this.config.set(k as ChartDimension, v);
			if (isUndefined(opts.axisNames[v])) opts.axisNames[v] = true;
		}

		for (const [k, v] of Object.entries(opts.axisNames)) {
			this.axisNames.set(k, new SvelteSet(axisOptionsToList(this.axesSize.get(k), v)));
		}
	}
	setColors(colors: Colors | undefined) {
		Object.entries(colors || {}).forEach(([k, colors]) => this.colors.set(k, colors));
	}

	setCoverage(coverage: Coverage) {
		if (!(coverage.indices instanceof SvelteMap)) coverage = makeIndicesReactive(coverage);
		this.coverage = coverage;
	}
	format(id: string, val: string | number | null) {
		if (isNull(val)) return 'NULL';
		if (typeof val === 'string') return val;
		return this.coverage?.parameters.get(id)?.unit?.format(val) ?? val.toString();
	}
	setSelected(selected: string[]) {
		selected.forEach((id) => this.selected.add(id));
	}
}

const SYMBOL = Symbol('COVERAGE');

export const setCovCtx = () => setContext(SYMBOL, new CoverageContext());
export const getCovCtx = () => getContext<ReturnType<typeof setCovCtx>>(SYMBOL);
export const hasCovCtx = () => hasContext(SYMBOL);
/**
 *
 * @param vals Should be sorted
 */
export function calculateMedian<T extends string | number>(vals: Array<T>): T | null {
	let index: [number, number] | number = Math.floor(vals.length / 2);
	if (index % 2 === 0) index = [index, index - 1];
	if (Array.isArray(index)) {
		const [a, b] = [vals[index[0]], vals[index[1]]];
		if (typeof a === 'string') return null;
		return (((a as number) + (b as number)) / 2) as T;
	}
	return vals.at(index) ?? null;
}

class Box {
	value = $state(new SvelteMap<string, number>());
	constructor(v: Map<string, number>) {
		v.forEach((v, k) => this.value.set(k, v));
	}
}

function makeIndicesReactive(cov: Coverage) {
	const indices = new Box(cov.indices);
	Object.defineProperty(cov, 'indices', {
		get: () => indices.value,
		set: (v) => {
			indices.value = v;
		},
		configurable: true,
		enumerable: true
	});
	return cov;
}

// Source - https://stackoverflow.com/a/1484514
// Posted by Anatoliy, modified by community. See post 'Timeline' for change history
// Retrieved 2026-08-20, License - CC BY-SA 3.0

export function getRandomColor() {
	const letters = '0123456789ABCDEF';
	let color = '#';
	for (let i = 0; i < 6; i++) {
		color += letters[Math.floor(Math.random() * 16)];
	}
	return color;
}
