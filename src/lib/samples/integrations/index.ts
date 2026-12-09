import { type Samples } from '../index';
import sample from './maplibre.ts?raw';
import layerchart from './layerchart?raw';
export default {
	LayerChart: {
		code: layerchart,
		title: 'layerchart',
		download: layerchart,
		lang: 'ts'
	},
	'MapLibre-GL': {
		lang: 'ts',
		code: sample,
		file: 'src/lib/plugin-maplibre/types.d.ts',
		title: 'maplibre-gl',
		download: sample
	}
} satisfies Samples;
