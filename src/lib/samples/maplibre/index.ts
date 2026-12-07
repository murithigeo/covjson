import { jsts, type Samples } from '../index';
import sample from './sample.ts?raw';

export default {
	[jsts]: {
		lang: 'ts',
		code: sample,
		file: 'src/lib/plugin-maplibre/types.d.ts'
	}
} satisfies Samples;
