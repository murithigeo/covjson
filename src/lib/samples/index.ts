export const jsts = 'JavaScript/TypeScript';
export const vanilla = 'Vanilla JS';
export const sveltekit = 'SvelteKit (+SSR)';
export const hooks = '+hooks.server.ts';
export const layout = '+layout.svelte';
export const page = 'my-component';

export interface Sample {
	code: string; // The code itself
	lang: 'ts' | 'html' | 'svelte' | 'md';
	file?: string;
	// title: string;
}

export type Samples = Record<string, Sample | Record<string, Sample>>;
