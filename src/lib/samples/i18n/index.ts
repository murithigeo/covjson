import { hooks, jsts, layout, page, sveltekit, type Samples } from '../index';
import { useHook, useLayout } from '../reusables';
import js from './js?raw';
import svelte from './+page.svelte?raw';
export default {
	[jsts]: {
		code: js,
		file: 'src/lib/core/parameter.ts',
		lang: 'ts'
	},
	[sveltekit]: {
		[hooks]: useHook('i18n'),
		[layout]: useLayout('i18n'),
		[page]: { code: svelte, lang: 'svelte' }
	}
} satisfies Samples;
