import { type Samples, type Sample, Labels } from '../index';
import svelte from './component.svelte?raw';
import chartConfig from './chart-config.md?raw';
import Coverage from './coverage.svelte';
import { useVanilla, useHook, useLayout, useViteConfig, parseTsFile } from '../reusables';

const html = await import('./vanilla.html?raw').then((code) => useVanilla(code));
export default {
	Example: {
		[Labels.preview]: {
			code: Coverage
		},
		[Labels.data]: {
			code: await import('./coverage.json5?raw').then((src): string => src.default),
			title: 'coverage',
			lang: 'json5',
			file: 'src/lib/samples/coverage/coverage.json5'
		}
	},
	[Labels.jsts]: await import('./javascript?raw').then((src) =>
		parseTsFile(src.default, { file: './src/lib/core/coverage.ts', title: 'coverage' })
	),
	[Labels.sveltekit]: {
		'Axes Config': {
			code: chartConfig,
			lang: 'md',
			download: chartConfig,
			title: 'config'
		},
		[Labels.component]: {
			code: svelte,
			lang: 'svelte',
			download: svelte
		},
		[Labels.vite]: useViteConfig(),
		[Labels.hooks]: useHook('coverage'),
		[Labels.layout]: useLayout('coverage')
	},
	[Labels.vanilla]: {
		lang: 'html',
		code: html,
		title: 'coverage',
		download: html
	}
} satisfies Samples;
