import javascript from './javascript?raw';
import svelte from './+page.svelte?raw';
import { jsts, sveltekit, type Samples, vanilla, hooks, layout, page, vite } from '../index';
import { useHook, useLayout, useVanilla, useViteConfig } from '../reusables';
let html = await import('./vanilla.html?raw').then((code) => useVanilla(code));

export default {
	[jsts]: {
		code: javascript,
		lang: 'ts',
		title: 'range',
		download: javascript
	},
	[sveltekit]: {
		[hooks]: useHook('range'),
		[vite]: useViteConfig(),
		[layout]: useLayout('range'),
		[page]: { code: svelte, lang: 'svelte' }
	},
	[vanilla]: {
		code: html,
		lang: 'html',
		title: 'range',
		download: html
	}
} satisfies Samples;
