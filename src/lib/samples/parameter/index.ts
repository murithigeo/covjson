import { Labels, type Samples } from '../index';
import { parseTsFile, useHook, useLayout, useViteConfig } from '../reusables';
import js from './javascript?raw';
import svelte from './page.svelte?raw';
import data from './parameter.json5?raw';
import Preview from './parameter.svelte';
export default {
	Example: {
		[Labels.preview]: {
			code: Preview
		},
		[Labels.data]: {
			code: data,
			lang: 'ts'
		}
	},
	[Labels.jsts]: await import('./javascript?raw').then((src) =>
		parseTsFile(src, { title: 'parameter', file: './src/lib/core/parameter.ts' })
	),
	[Labels.sveltekit]: {
		[Labels.component]: {
			code: svelte,
			download: svelte,
			file: 'src/lib/plugin-ui/parameter/parameter.svelte',
			lang: 'svelte'
		},
		[Labels.hooks]: useHook('parameter'),
		[Labels.layout]: useLayout('parameter'),
		[Labels.vite]: useViteConfig()
	}
} satisfies Samples;
