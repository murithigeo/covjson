import javascript from './javascript?raw';
import svelte from './component.svelte?raw';
import { type Samples, Labels } from '../index';
import { useHook, useLayout, useVanilla, useViteConfig } from '../reusables';
import data from './range.json5?raw';
import Preview from './range.svelte';

let html = await import('./vanilla.html?raw').then((code) => useVanilla(code));

export default {
	Example: {
		[Labels.preview]: {
			code: Preview
		},
		[Labels.data]: {
			code: data,
			lang: 'json5'
		}
	},
	[Labels.jsts]: {
		code: javascript,
		lang: 'ts',
		title: 'range',
		download: javascript
	},
	[Labels.sveltekit]: {
		[Labels.component]: { code: svelte, lang: 'svelte' },
		[Labels.hooks]: useHook('range'),
		[Labels.vite]: useViteConfig(),
		[Labels.layout]: useLayout('range')
	},
	[Labels.vanilla]: {
		code: html,
		lang: 'html',
		title: 'range',
		download: html
	}
} satisfies Samples;
