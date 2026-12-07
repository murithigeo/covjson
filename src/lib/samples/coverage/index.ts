import { hooks, jsts, layout, sveltekit, vanilla, type Samples, page } from '../index.ts';
import loading from './loading?raw';
import querying from './querying?raw';
import svelte from './+page.svelte?raw';
import chartConfig from './chart-config.md?raw';
import vanillajs from './vanilla.html?raw';
import { useHook, useLayout } from '../reusables';
const lang = 'ts';
const file = 'src/lib/core/coverage.ts';
export default {
	[jsts]: {
		Loading: {
			code: loading,
			lang,
			file
		},
		Querying: {
			code: querying,
			lang,
			file
		}
	},
	[vanilla]: {
		lang: 'html',
		code: vanillajs
	},
	[sveltekit]: {
		[hooks]: useHook('coverage'),
		[layout]: useLayout('coverage'),
		'Choosing Chart Axes Config': {
			code: chartConfig,
			lang: 'md'
		},
		[page]: {
			code: svelte,
			lang: 'svelte'
		}
	}
} satisfies Samples;
