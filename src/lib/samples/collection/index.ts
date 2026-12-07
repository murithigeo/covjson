import { jsts, type Samples } from '../index';
import javascript from './javascript?raw';
export default {
	[jsts]: {
		code: javascript,
		file: 'src/lib/core/coverage-collection.ts',
		lang: 'ts'
	}
} satisfies Samples;
