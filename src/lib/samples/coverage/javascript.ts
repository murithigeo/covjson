import { Coverage } from '@murithigeo/covjson/core';
import type { Grid } from 'coveragejson';

// Use the .load method in order to resolve the domain property if it is a property
const coverage = await Coverage.load<Grid>('/playground/coverages/grid-tiled.covjson');

// If you use the constructor to get a Coverage, remote ranges are resolved when data is first fetched
const notYetLoadedRanges = coverage._ranges;

// Get the axes as a GeoJSON Feature Object containing only the spatial components of selected axes
const feature = coverage.feature;

//!Querying!//

// The .getData allows you to get one row of data values
// Pass a LngLat pair or use previously computed indices
const ref = new Map<string, number>().set('x', 0).set('y', 0);

// {x:0,y:0,t:0,[FOO]:1}
const data = await coverage.getData(ref, {
	ranges: ['FOO'] // Only load these ranges
});
