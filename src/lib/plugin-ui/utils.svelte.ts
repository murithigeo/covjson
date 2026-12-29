import type { Domain } from 'coveragejson';
import type { Coverage } from '../core';
import { SvelteMap } from 'svelte/reactivity';
import type { Theme } from './types';
import type { Color, PrimitiveColor } from './coverage/coverage.svelte';

class Box {
	value = $state(new SvelteMap<string, number>());
	constructor(v: Map<string, number>) {
		v.forEach((v, k) => this.value.set(k, v));
	}
}

export function makeIndicesReactive<D extends Domain>(cov: Coverage<D>) {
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
export function getColor(color: Color<object | string>, theme: Theme): Color<string> {
	const themeColor = (color: PrimitiveColor) => (typeof color === 'string' ? color : color[theme]);
	const colors = Object.entries(color).map(([k, color]) => [k, themeColor(color)] as const);

	return Object.fromEntries(colors) as Color<string>;
}
