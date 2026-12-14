import hooks from './hooks.ts?raw';
import component from './component.svelte?raw';
import layout from './layout.svelte?raw';
import maplibre from './maplibre?raw';
import type { Component } from 'svelte';

export interface Sample {
	code: string | Component;
	file?: string;
	lang: 'ts' | 'svelte';
}

export type Samples = Record<string, Sample | Record<string, Sample>>;

export default {
	'SvelteKit (+SSR)': {
		'my-component': { code: component, lang: 'svelte' },
		'hooks.server.ts': { code: hooks, lang: 'ts' },
		'+layout.svelte': { code: layout, lang: 'svelte' }
	},
	'MapLibre-GL': { code: maplibre, lang: 'ts' }
} satisfies Samples;
