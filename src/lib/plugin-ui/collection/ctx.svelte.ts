import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import type { ParameterColor, RangeStatistics } from '../types';
import { getContext, hasContext, onDestroy, setContext } from 'svelte';
import { Coverage, CoverageCollection, Parameter, Range, Referencing } from '#lib/core/index.ts';

export class CollectionCtx {
	stats = new SvelteMap<string, RangeStatistics>();
	colors = new SvelteMap<string, ParameterColor>();
	selected = new SvelteSet<string>();
	coverages = $state<Coverage[]>([]);
	parameters = new SvelteMap<string, Parameter>();
	referencing = $state<Referencing>();
	/**
	 * The coverageUUID and all parameters inside
	 */
	ranges = new SvelteMap<string, SvelteMap<string, Range>>();

	constructor() {
		onDestroy(() => {
			this.parameters.clear();
			this.referencing = undefined;
			this.selected.clear();
			this.colors.clear();
			this.stats.clear();
			this.ranges.clear();
		});
	}
	setData(data: CoverageCollection): void {
		data.parameters.forEach((value, key) => this.addParameter(key, value));
		this.coverages = data.coverages;
		this.referencing = data.referencing;
	}
	addParameter(key: string, value: Parameter) {
		if (this.parameters.has(key)) return;
		this.parameters.set(key, value);
	}
}

const symbol = Symbol('Collection');
export const setCollectionCtx = () => setContext(symbol, new CollectionCtx());
export const getCollectionCtx = () => getContext<ReturnType<typeof setCollectionCtx>>(symbol);
export const hasCollectionCtx = () => hasContext(symbol);
