import type { Coverage } from '#lib/core/coverage.ts';
import { createContext, onDestroy, onMount } from 'svelte';
import type {
	Axis,
	ChartDimension,
	Color,
	Colors,
	CoverageProps,
	GetPolygonLabel,
	ParameterColor,
	RangeStatistics,
	Theme
} from '../types';
import {
	axisOptionsToList,
	cartesianProduct,
	CustomDate,
	type DataRow,
	isNull,
	isUndefined,
	minMax,
	Range,
	Referencing
} from '#lib/core/index.ts';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { defaultColor } from './constants';
import { themeWatch } from '../css/utils';
import { makePropReactive } from '../utils.svelte';

export class CoverageContext {
	theme = $state<Theme>('light');
	defaultColor = $derived(defaultColor[this.theme]);
	coverage = $state<Coverage>();
	getPolygonLabel?: GetPolygonLabel;
	indices = $derived(new SvelteMap(this.coverage?.indices));
	selected = new SvelteSet<string>();
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	rangeIds = $derived(this.coverage?.rangeIds ?? new Map<string, string>());
	config = new SvelteMap<ChartDimension, Axis>();
	axisNames = new SvelteMap<string, SvelteSet<number>>();
	axesSize = $derived(new SvelteMap<string, number>(this.coverage?.axesSize));
	stats = new SvelteMap<string, RangeStatistics>();
	colors = new SvelteMap<string, ParameterColor>();
	tooltip = $state<Array<DataRow>>([]);
	data = new SvelteMap<ReturnType<typeof this.buildDataKey>, DataRow>();
	referencing = $state<Referencing>();
	chartData = $derived(
		this.getActiveData(
			this.indices,
			[...this.config.values()],
			[...this.axesSize.keys()],
			this.axisNames
		)
	);
	chartColor = $derived(this.getChartColors(this.theme, this.colors));

	constructor() {
		onMount(() => themeWatch((th) => (this.theme = th)));
		$effect(() => {
			const controller = new AbortController();
			this.coverage
				?.query(this.coverage.indices, {
					axisNames: this.axisNames,
					ranges: [...this.rangeIds.keys()],
					cb: (name, range) => this.updateRangeStats(name, range),
					signal: controller.signal
				})
				.then((rows) => this.updateCache(rows));
		});

		onDestroy(() => {
			this.coverage = undefined;
			this.axisNames.clear();
			this.config.clear();
			this.data.clear();
			this.stats.clear();
			this.tooltip = [];
			this.colors.clear();
			this.getPolygonLabel = undefined;
			this.referencing = undefined;
		});
	}
	resolve(axisName: Axis | string, idx: number, opts: { format: boolean; chart: boolean }) {
		const value = this.coverage?.domain.resolveAxisIdx(
			axisName,
			idx,
			opts.format,
			this.referencing
		);
		if (Array.isArray(value)) {
			return this.getPolygonLabel?.(idx, value) || JSON.stringify(value, null, 2);
		}
		if (opts.chart) {
			if (typeof value === 'string' && axisName === 't') return new CustomDate(value);
			if (typeof value === 'object' && value.t) return new CustomDate(value.t.toString());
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
		const { z, t } = Object.fromEntries(this.axesSize.entries());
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

	getActiveData(
		idx: Map<string, number>,
		config: string[],
		axisIds: string[],
		axisNames: Map<string, Set<number>>
	): DataRow[] {
		const indices = axisIds.map((an) => {
			let set: Array<number>;
			if (!config.includes(an)) set = [idx.get(an) ?? 0];
			else if (axisNames.has(an)) set = [...axisNames.get(an)!];
			else set = axisOptionsToList(this.axesSize.get(an));

			return set;
		});
		return cartesianProduct(...indices)
			.map((idx) => this.buildDataKey(idx.reduce((l, r, i) => ({ ...l, [axisIds[i]]: r }), {})))
			.map((key) => this.data.get(key))
			.filter((v) => !isUndefined(v));
	}
	computeRangeStats(id: string, range: Range): RangeStatistics {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const parameters = new Map(this.coverage?.parameters);
		const stats: RangeStatistics = { 'data-type': range.dataType, totalSize: range.totalSize };

		if (range.dataType === 'string') {
			stats.median = calculateMedian([
				...range.values
					.map((v) => (isNull(v) ? '' : v))
					.sort((a, b) => a.toString().localeCompare(b.toLocaleString()))
			]);
		} else {
			const values = range.values as Array<number | null>;
			[stats.min, stats.max] = minMax(values);
			stats.frequency = parameters.get(id)?.bin(values);
			const vals = [...values].map((v) => (isNull(v) ? 0 : v)).sort((a, b) => a - b);
			stats.mean = vals.reduce((l, r) => l + r) / range.totalSize;
			stats.median = calculateMedian([...vals]);
		}
		return stats;
	}
	updateRangeStats(id: string, range: Range) {
		if (range.type === 'NdArray' && this.stats.has(id)) return;
		this.stats.set(id, this.computeRangeStats(id, range));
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
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const parameters = new Map(this.coverage?.parameters);
		const rangeIds = [...this.rangeIds.entries()];
		const axisNames = [...this.axesSize.keys()];
		const getCategory = (id: string, val: string | null | number) => {
			if (isNull(val)) return null;
			return parameters.get(id)?.getCategory(val)?.id ?? null;
		};

		for (const row of rows) {
			const key = this.buildDataKey(row);
			if (this.data.has(key)) continue;

			const record = { ...row };
			for (const [key, flatKey] of rangeIds) {
				const value = record[flatKey];
				if (isUndefined(value)) continue;
				record[flatKey + ':parameter'] = this.format(key, value);
				record[flatKey + ':cat'] = getCategory(key, value);
			}
			for (const an of axisNames) {
				const idx = record[an] as number;
				record[`${an}:val:chart`] = this.resolve(an, idx, { chart: true, format: false });
				record[`${an}:val:tooltip`] = this.resolve(an, idx, { chart: false, format: true });
			}
			this.data.set(key, record);
		}
	}
	updateColor(id: string, colors?: ParameterColor) {
		if (!colors) colors = { default: defaultColor };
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
		coverage = makePropReactive(coverage, 'indices');
		for (const [id, range] of coverage.ranges) {
			if (range.type === 'NdArray') this.updateRangeStats(id, range);
		}
		this.coverage = coverage;
	}
	format(id: string, val: string | number | null) {
		if (isNull(val)) return 'NULL';
		if (typeof val === 'string') return val;
		return this.coverage?.parameters.get(id)?.unit?.format(val) ?? val.toString();
	}

	getChartColors(theme: typeof this.theme, colors: SvelteMap<string, ParameterColor>) {
		// eslint-disable-next-line svelte/prefer-svelte-reactivity
		const cols = new Map<string, ParameterColor<string>>();
		const getColor = (color: Color) => (typeof color === 'string' ? color : color[theme]);
		for (const [paramId, color] of colors) {
			const color_ = Object.entries(color).map(([id, color]) => [id, getColor(color)]);
			cols.set(paramId, Object.fromEntries(color_));
		}

		return cols;
	}
	setReferencing(referencing?: Referencing) {
		this.referencing = referencing;
	}
}
export const [getCovCtx, setCovCtx, hasCovCtx] = createContext<CoverageContext>();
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

// class Box {
// 	value = $state(new SvelteMap<string, number>());
// 	constructor(v: Map<string, number>) {
// 		v.forEach((v, k) => this.value.set(k, v));
// 	}
// }

// function makeIndicesReactive(cov: Coverage) {
// 	const indices = new Box(cov.indices);
// 	Object.defineProperty(cov, 'indices', {
// 		get: () => indices.value,
// 		set: (v) => {
// 			indices.value = v;
// 		},
// 		configurable: true,
// 		enumerable: true
// 	});
// 	return cov;
// }
