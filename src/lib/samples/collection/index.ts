import {
	hooks,
	jsts,
	layout,
	page,
	sveltekit,
	vanilla,
	vite,
	type Sample,
	type Samples
} from '../index';
import { getStartLine, useVanilla, useHook, useLayout, useViteConfig } from '../reusables';
import javascript from './javascript?raw';
import svelte from './+page.svelte?raw';

let html = await import('./vanilla.html?raw').then((code) => useVanilla(code));

const [Loading, Querying] = javascript
	.split('//!')
	.map((c) => c.trimStart().trimEnd())
	.map((code, i, arr): Sample => ({
		code,
		title: 'collection',
		download: javascript,
		lang: 'ts',
		startLine: getStartLine(i, arr)
	}));

export default {
	[jsts]: {
		Loading,
		Querying
	},
	[sveltekit]: {
		[hooks]: useHook('coverage-collection'),
		[layout]: useLayout('coverage-collection'),
		[vite]: useViteConfig(),
		[page]: {
			lang: 'svelte',
			code: svelte
		}
	},
	[vanilla]: {
		code: html,
		lang: 'html',
		title: 'coverage-collection',
		download: html
	}
} satisfies Samples;
