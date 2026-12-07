import vanillacode from './vanilla.html?raw';
import svelte from './+page.svelte?raw';
import javascript from './javascript.ts?raw';
import { jsts, sveltekit, type Samples, vanilla, hooks, layout, page } from '../index';
import { useHook, useLayout } from '../reusables';

export default {
	[jsts]: {
		code: javascript,
		lang: 'ts'
	},
	[sveltekit]: {
		[hooks]: useHook('range'),
		[layout]: useLayout('range'),
		[page]: { code: svelte, lang: 'svelte' }
	},
	[vanilla]: {
		code: vanillacode,
		lang: 'html'
	}
} satisfies Samples;
