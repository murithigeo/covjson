import hooks from './hooks_server.ts?raw';
import vanilla from './vanilla.html?raw';
import layout from './+layout.svelte?raw';
import page from './+page.svelte?raw';
import pure from './pure.ts?raw';
import type { Samples } from '../index';
export default {
	JavaScript: {
		code: pure,
		lang: 'ts'
	},
	'SvelteKit (+SSR)': {
		'hooks.server.ts': {
			code: hooks,
			lang: 'ts'
		},
		'+layout.svelte': { code: layout, lang: 'svelte' },
		'+page.svelte': { code: page, lang: 'html' }
	},
	'Vanilla JS': {
		code: vanilla,
		lang: 'ts'
	}
} satisfies Samples;
