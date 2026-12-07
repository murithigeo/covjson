import { hooks, jsts, layout, sveltekit, type Samples } from '../index';
import { useHook, useLayout } from '../reusables';
import js from './js?raw';

export default {
	[jsts]: {
		code: js,
		lang: 'ts',
		file: 'src/lib/core/parameter.ts'
	},
	[sveltekit]: {
		[hooks]: useHook('parameter'),
		[layout]: useLayout('parameter')
	}
} satisfies Samples;
