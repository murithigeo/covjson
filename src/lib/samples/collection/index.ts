import { Labels, type Sample, type Samples } from '../index';
import {
	getStartLine,
	useVanilla,
	useHook,
	useLayout,
	useViteConfig,
	parseTsFile
} from '../reusables';
import svelte from './collection.svelte?raw';

let html = await import('./vanilla.html?raw').then((code) => useVanilla(code));

export default {
	[Labels.jsts]: await import('./javascript?raw').then((code) =>
		parseTsFile(code.default, {
			title: 'coverage-collection',
			file: './src/lib/core/coverage-collection.ts'
		})
	),
	[Labels.sveltekit]: {
		[Labels.sveltekit]: {
			lang: 'svelte',
			code: svelte
		},
		[Labels.hooks]: useHook('coverage-collection'),
		[Labels.layout]: useLayout('coverage-collection'),
		[Labels.vite]: useViteConfig()
	},
	[Labels.vanilla]: {
		code: html,
		lang: 'html',
		title: 'coverage-collection',
		download: html
	}
} satisfies Samples;
