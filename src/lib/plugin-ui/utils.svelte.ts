import { SvelteMap } from 'svelte/reactivity';
import type { Coverage } from '../core';
import type { ParameterColor, Theme } from './types';

export function makeIndicesReactive(cov: Coverage) {
	let indices = new SvelteMap(cov.indices);
	Object.defineProperty(cov, 'indices', {
		get: () => indices,
		set: (v) => (indices = new SvelteMap(v)),
		configurable: true,
		enumerable: true
	});
	return cov;
}
// class Box<T> {
// 	value = $state<T>();
// 	constructor(v: T) {
// 		this.value = v;
// 	}
// }

// export function makePropReactive<T, V extends keyof T>(obj: T, prop: V) {
// 	let box = $state(obj[prop]);
// 	Object.defineProperty(obj, prop, {
// 		get: () => box,
// 		set: (v) => {
// 			box = v;
// 		},
// 		configurable: true,
// 		enumerable: true
// 	});
// 	return obj;
// }

export function getColor(color: ParameterColor, theme: Theme): ParameterColor<string> {
	const themeColor = (color: string | Record<Theme, string>) =>
		typeof color === 'string' ? color : color[theme];
	const colors = Object.entries(color).map(([k, color]) => [k, themeColor(color)] as const);

	return Object.fromEntries(colors) as ParameterColor<string>;
}
