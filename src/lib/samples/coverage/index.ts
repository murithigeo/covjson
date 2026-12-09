import {
	hooks,
	jsts,
	layout,
	sveltekit,
	vanilla,
	type Samples,
	page,
	vite,
	type Sample
} from '../index';
import javascript from './javascript?raw';
import svelte from './+page.svelte?raw';
import chartConfig from './chart-config.md?raw';
import { getStartLine, useVanilla, useHook, useLayout, useViteConfig } from '../reusables';

const html = await import('./vanilla.html?raw').then((code) => useVanilla(code));

const [Loading, Querying] = javascript
	.split('//!')
	.map((c) => c.trimEnd().trimStart())
	.map((code, i, arr): Sample => ({
		code,
		lang: 'ts',
		startLine: getStartLine(i, arr),
		file: 'src/lib/core/coverage.ts',
		title: 'coverage'
	}));

export default {
	[jsts]: {
		Loading,
		Querying
	},

	[sveltekit]: {
		'Axes Config': {
			code: chartConfig,
			lang: 'md',
			download: chartConfig,
			title: 'config'
		},
		[vite]: useViteConfig(),
		[hooks]: useHook('coverage'),
		[layout]: useLayout('coverage'),
		[page]: {
			code: svelte,
			lang: 'svelte',
			download: svelte
		}
	},
	[vanilla]: {
		lang: 'html',
		code: html,
		title: 'coverage',
		download: html
	}
} satisfies Samples;
