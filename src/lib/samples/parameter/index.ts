import { hooks, jsts, layout, page, sveltekit, type Samples } from '../index';
import { useHook, useLayout } from '../reusables';
import js from './javascript?raw';
import svelte from './page.svelte?raw';
export default {
	[jsts]: {
		code: js,
		lang: 'ts',
		file: 'src/lib/core/parameter.ts',
		title: 'parameter',
		download: js
	},
	[sveltekit]: {
		[hooks]: useHook('parameter'),
		[layout]: useLayout('parameter'),
		[page]: {
			title: page,
			code: svelte,
			download: svelte,
			file: 'src/lib/plugin-ui/parameter/parameter.svelte',
			lang: 'svelte'
		}
	}
} satisfies Samples;
