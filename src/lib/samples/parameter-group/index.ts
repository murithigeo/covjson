import { Labels, type Samples } from '../index';
import { useVanilla } from '../reusables';
import js from './javascript?raw';

let html = await import('./vanilla.html?raw').then((code) => useVanilla(code));

export default {
	[Labels.jsts]: {
		code: js,
		lang: 'ts',
		file: 'src/lib/core/parameter.ts',
		title: 'parameter-group',
		download: js
	},
	[Labels.vanilla]: {
		download: html,
		code: html,
		lang: 'html',
		title: 'vanilla'
	}
} satisfies Samples;
