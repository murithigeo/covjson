import type { EditorFolder } from './json/Editor.svelte';

const prefix = '/playground/coverages';

const names = [
	'Grid Tiled',
	'Grid Categorical',
	'Grid Domain',
	'Grid Domain BNG',
	'Grid',
	'MultiPolygon',
	'Point Collection',
	'Point',
	'PointSeries',
	'PolygonSeries',
	'Profile Collection',
	'Profile',
	'Trajectory'
] as const;

export default {
	'covjson.org': names
		.map((name) => `${prefix}/${name.replaceAll(' ', '-').toLowerCase()}.covjson`)
		.map((url, i) => [names[i], url] as const)
		.reduce((l: EditorFolder, [name, url]) => ({ ...l, [name]: url }), {}),
	custom: {
		'MetOcean Example': '/playground/custom/metocean.covjson'
	}
} satisfies Record<string, EditorFolder>;
