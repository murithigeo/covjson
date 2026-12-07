import { MaplibrePlugin } from '@murithigeo/covjson/plugin-maplibre';
import { addSourceType, Map } from 'maplibre-gl';

//@ts-expect-error weird error but forge on
addSourceType('coveragejson', MaplibrePlugin)
	.then(() => console.log('Plugin Registered'))
	// If you app uses HMR, best catch this
	.catch((err) => console.log('Plugin Already Registered', err));

// Maplibre is not bundled
const map = new Map({ container: 'map' });

map.on('load', ({ target: map }) => {
	map.addSource('covjson-grid', {
		type: 'coveragejson', //Should match the prefix used to register plugin,
		data: '/playground/coverages/grid-tiled.covjson',
		reproject: false,
		onRangeLoadError: (data) => {},
		listenTo: {
			events: ['click'], // Listen to the following events on the following layers and compute event.coverages
			layers: ['sample-data']
		}
	});
	map.addLayer({
		id: 'sample-data',
		source: 'covjson-grid',
		type: 'line' // Draw the cell boundaries
	});

	// You can also get coverages associated with a click event manually
	map.on('click', 'sample-data', (e) => {
		const coverages = map
			.getSource<MaplibrePlugin>('covjson-grid')
			?.getCoveragesFromFeatureList(e.features || [], e.lngLat);
		// Do something with the coverages
	});
});
