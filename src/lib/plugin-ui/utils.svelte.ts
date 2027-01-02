import type { Domain } from 'coveragejson';
import type { Coverage } from '../core';
import { SvelteMap } from 'svelte/reactivity';
import type { Color, PrimitiveColor } from './coverage/types';
import type { Theme } from './css/utils';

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
export function getColor(color: Color<object> | Color<string>, theme: Theme): Color<string> {
	const themeColor = (color: PrimitiveColor) => (typeof color === 'string' ? color : color[theme]);
	const colors = Object.entries(color).map(([k, color]) => [k, themeColor(color)] as const);

	return Object.fromEntries(colors) as Color<string>;
}

/**
 * When crossing the SSR/Client boundary, arguments are passed as strings, so convert back to objects
 */
export function strToObject<D extends object | undefined>(val: string | D): D {
	if (typeof val === 'undefined') return undefined;
	if (typeof val === 'string') return JSON.parse(val);
	return val;
}

export function strToBoolean(val: string | undefined | boolean): boolean | undefined {
	if (typeof val === 'string') return Boolean(val);
	return val;
}
