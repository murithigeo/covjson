import type { Component } from 'svelte';
import type { WithRequiredProperty } from '../core';

export const Labels = {
	jsts: 'JavaScript/TypeScript',
	vanilla: 'Vanilla JS',
	sveltekit: 'SvelteKit (+SSR)',
	hooks: 'hooks.server.ts',
	layout: '+layout.svelte',
	component: 'my-component',
	preview: 'Preview',
	data: 'Data',
	vite: 'vite.config.ts'
} as const;
export interface CodeSample {
	code: string; // The code itself // Or the SvelteComponent to render directly
	lang: 'ts' | 'html' | 'svelte' | 'md' | 'json5';
	file?: string;
	startLine?: number;
	download?: string;
	title?: string;
}

export type Sample = CodeSample | ComponentSample;
export type Samples = Record<string, TopLevelCodeSample | ComponentSample | Record<string, Sample>>;

interface ComponentSample {
	code: Component;
}

export type TopLevelCodeSample = WithRequiredProperty<CodeSample, 'download' | 'title'>;
