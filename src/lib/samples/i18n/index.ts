import { hooks, jsts, layout, page, sveltekit, vite, type Samples } from '../index';
import { useHook, useLayout, useViteConfig } from '../reusables';
import js from './javascript?raw';
import svelte from './+page.svelte?raw';

export default {
	[jsts]: {
		code: js,
		file: 'src/lib/core/parameter.ts',
		lang: 'ts',
		title: 'i18n',
		download: js
	},
	[sveltekit]: {
		[vite]: useViteConfig(),
		[hooks]: useHook('i18n'),
		[layout]: useLayout('i18n'),
		[page]: { code: svelte, lang: 'svelte', download: svelte }
	}
} satisfies Samples;
