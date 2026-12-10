import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import type { ParameterColor, RangeStatistics } from '../types';
import { getContext, hasContext, setContext } from 'svelte';
import { CoverageCollection, Range } from '#lib/core/index.ts';

export class CollectionCtx {
	stats = new SvelteMap<string, RangeStatistics>();
	colors = new SvelteMap<string, ParameterColor>();
	selected = new SvelteSet<string>();
	collection = $state<CoverageCollection>();
	/**
	 * The coverageUUID and all parameters inside
	 */
	ranges = new SvelteMap<string, SvelteMap<string, Range>>();
}

const symbol = Symbol('Collection');
export const setCollectionCtx = () => setContext(symbol, new CollectionCtx());
export const getCollectionCtx = () => getContext<ReturnType<typeof setCollectionCtx>>(symbol);
export const hasCollectionCtx = () => hasContext(symbol);

const makeCoveragesReactive;
