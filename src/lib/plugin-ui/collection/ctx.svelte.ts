import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import type { ParameterColor, RangeStatistics } from '../types';
import { createContext, onDestroy } from 'svelte';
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
		$inspect(this.coverages);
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
		console.log(data.coverages.length);
		data.parameters.forEach((value, key) => this.addParameter(key, value));
		for (const cov of data.coverages) {
			const idx = this.coverages.findIndex((d) => d.uuid === cov.uuid);
			if (idx < 0) this.coverages.push(cov);
			else this.coverages[idx].indices = cov.indices;
		}

		this.referencing = data.referencing;
	}
	addParameter(key: string, value: Parameter) {
		if (this.parameters.has(key)) return;
		this.parameters.set(key, value);
	}
}

export const [getCollectionCtx, setCollectionCtx = (ctx) => ctx, hasCollectionCtx] =
	createContext<CollectionCtx>();
