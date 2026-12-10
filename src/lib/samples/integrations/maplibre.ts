import { MaplibrePlugin } from '@murithigeo/covjson/plugin-maplibre';
import { addSourceType, Map } from 'maplibre-gl';

//@ts-expect-error weird error but forge on
addSourceType('coveragejson', MaplibrePlugin)
	.then(() => console.error('Plugin Registered'))
	// If you app uses HMR, best catch this
	.catch((err) => console.error('Plugin Already Registered', err));

// Maplibre is not bundled
const map = new Map({ container: 'map' });

map.on('load', ({ target: map }) => {
	map.addSource('covjson-grid', {
		//Should match the prefix used to register plugin,
		type: 'coveragejson',
		data: '/playground/coverages/grid-tiled.covjson',
		reproject: false,
		/**
		 * Handles case where an NdArray is added as a top level data object
		 */
		onRangeLoadError: (data) => {}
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
