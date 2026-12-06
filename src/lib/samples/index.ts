export interface Sample {
	code: string; // The code itself
	lang: 'ts' | 'html' | 'svelte';
	// title: string;
}

export type Samples = Record<string, Sample | Record<string, Sample>>;
