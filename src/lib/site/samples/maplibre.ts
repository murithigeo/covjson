import { MaplibrePlugin } from '#lib/plugin-maplibre/plugin.ts';
import { addSourceType, Map } from 'maplibre-gl';

/**
 * Maplibre is not bundled and must be installed
 */

/**
 * The prefix registered must be the one used
 */
const type = 'coveragejson';
addSourceType(type, MaplibrePlugin)
	.then(() => console.log('Plugin Registered'))
	// May be necessary if you are using HMR
	.catch((err) => console.error('Plugin Already Registered', err));

const map = new Map({ container: 'map' });

map.on('load', ({ target: map }) => {
	map.addSource('sample-data', { type, data: '/playground/coverages/grid-tiled.covjson' });
	map.addLayer({ source: 'sample-data', id: 'line-layer', ...options });

	map.on('click', 'line-layer', (e) => {
		const collection = map.getSource<MaplibrePlugin>('sample-data')?.queryMapEvent(e);
	});
});
