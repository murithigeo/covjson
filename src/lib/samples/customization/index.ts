import { Labels, type Samples } from '../index';
import { parseTsFile } from '../reusables';
import Chart from './chart.svelte';
export default {
	Colors: await import('./colors?raw').then((src) =>
		parseTsFile(src, {
			startSection: 'Colors',
			title: 'customization',
			file: './src/lib/samples/customization/colors.ts'
		})
	),
	'Chart Axis': { code: Chart }
} satisfies Samples;
