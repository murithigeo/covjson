import { jsts, type Sample, type Samples } from '../index';
import { getStartLine } from '../reusables';
import javascript from './javascript?raw';

const [Loading, Subsetting] = javascript
	.split('//!')
	.map((c) => c.trimStart().trimEnd())
	.map((code, i, str): Sample => ({
		lang: 'ts',
		file: 'src/lib/core/domain/index.ts',
		title: 'domain',
		code,
		startLine: getStartLine(i, str)
	}));

export default {
	[jsts]: {
		Loading,
		Subsetting
	}
} satisfies Samples;
