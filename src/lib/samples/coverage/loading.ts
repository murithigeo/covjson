import { Coverage } from '@murithigeo/covjson/core';
import type { Grid } from 'coveragejson';

// Use the .load method in order to resolve the domain property if it is a property
export const coverage = await Coverage.load<Grid>('/playground/coverages/grid-tiled.covjson');

// If you use the constructor to get a Coverage, some ranges may yet to be resolved, and resolved during first fetch
const notYetLoadedRanges = coverage._ranges;

// Get the axes as a GeoJSON Geometry. Note that they have been coerced to geometries
