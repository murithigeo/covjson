import { jsts, type Samples } from '../index';
import loading from './loading.ts?raw';
import subsetting from './subsetting?raw';
const file = 'src/lib/core/domain/index.ts';
export default {
	[jsts]: {
		Loading: {
			lang: 'ts',
			code: loading,
			file
		},
		Subsetting: {
			lang: 'ts',
			code: subsetting,
			file
		}
	}
} satisfies Samples;
