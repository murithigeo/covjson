import { jsts, vanilla, type Samples } from '../index';
import { useVanilla } from '../reusables';
import js from './javascript?raw';

let html = await import('./vanilla.html?raw').then((code) => useVanilla(code));

export default {
	[jsts]: {
		code: js,
		lang: 'ts',
		file: 'src/lib/core/parameter.ts',
		title: 'parameter-group',
		download: js
	},
	[vanilla]: {
		download: html,
		code: html,
		lang: 'html',
		title: 'vanilla'
	}
} satisfies Samples;
