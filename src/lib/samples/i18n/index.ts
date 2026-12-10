import { Labels, type Samples } from '../index';
import { parseTsFile, useHook, useLayout, useViteConfig } from '../reusables';
import js from './javascript?raw';
import svelte from './page.svelte?raw';
import json from './i18n.json5?raw';
import Render from './i18n.svelte';

export default {
	Example: {
		[Labels.preview]: {
			code: Render
		},
		[Labels.data]: {
			code: json,
			lang: 'json5',
			title: 'i18',
			file: './src/lib/samples/i18n/i18n.json5'
		}
	},
	[Labels.jsts]: await import('./javascript?raw').then((src) =>
		parseTsFile(src.default, { file: './src/lib/core/parameter.ts', title: 'i18n' })
	),
	[Labels.sveltekit]: {
		[Labels.component]: { code: svelte, lang: 'svelte', download: svelte },
		[Labels.vite]: useViteConfig(),
		[Labels.hooks]: useHook('i18n'),
		[Labels.layout]: useLayout('i18n')
	}
} satisfies Samples;
