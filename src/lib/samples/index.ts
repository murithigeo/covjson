import { VERSION } from 'svelte/compiler';
import type { WithRequiredProperty } from '../core';

export const jsts = 'JavaScript/TypeScript';
export const vanilla = 'Vanilla JS';
export const sveltekit = 'SvelteKit (+SSR)';
export const hooks = '+hooks.server.ts';
export const layout = '+layout.svelte';
export const page = 'my-component';
export const vite = 'vite.config.ts';

export interface Sample {
	code: string; // The code itself // Or the SvelteComponent to render directly
	lang: 'ts' | 'html' | 'svelte' | 'md';
	file?: string;
	startLine?: number;
	download?: string;
	title?: string;
}

export type Samples = Record<
	string,
	WithRequiredProperty<Sample, 'title' | 'download'> | Record<string, Sample>
>;
