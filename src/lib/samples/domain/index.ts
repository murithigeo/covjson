import { Labels, type Sample, type Samples } from '../index';
import { getStartLine, parseTsFile } from '../reusables';
import javascript from './javascript?raw';

export default {
	[Labels.jsts]: await import('./javascript?raw').then((src) =>
		parseTsFile(src.default, { title: 'domain', file: './src/lib/core/domain/index.ts' })
	)
} satisfies Samples;
