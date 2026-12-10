import { load, getDomain, Grid } from '@murithigeo/covjson/core';
import type { Coverage, Grid as GridDomain } from 'coveragejson';
import data from './domain.json5';

/**
 * While the getDomain function can infer the .domainType property, it can also return something you did not expect
 */
let domain = await load<Coverage<GridDomain>>('/playground/coverages/grid-tiled.covjson').then(
	(d) => getDomain(d.domain)
);

/**
 * You can also instantiate a Domain class directly
 */
domain = new Grid(data);

//!Cloning!//

/**
 * Often times, you may want a 'readonly' copy of the domain so you can carry out destructive operations on the domain
 * This method instantiates a new Domain class so you can reproject/subset without the unease of losing your data
 */
const clone = await domain.clone().reproject({ crs: { id: 'EPSG:32737' } });

//!Subsetting!//

/**
 * Subsetting allows you to get a slice of a much larger domain
 * You can pass which axis indices you want to keep or use a Bounding Box
 * @returns {undefined} If a integral value of the domain fails to pass the condition
 */
let subsettedDomain = domain.subset([33, -4, 42, 5]);
subsettedDomain = domain.subset({
	x: true, // Keep everything
	y: [1, 2], // Only keep the indices at these indices
	t: false, // Don't load anything from this. However, in some cases, at least one value is kept because without it, the data loses context
	z: 1 // Only keep the value at this index
});

// Check if the subsetted Domain is undefined because if some axis indices do not meet the criteria, the result is undefined
if (subsettedDomain) {
	// Do something with the subsetted domain
}

//!axesSize!//

/**
 * The axesSize keeps track of how many values are in the domain
 * @example x=>10, y=>5, t=>2,z=>0
 */
let axesSize = domain.axesSize;

//!z!//

/**
 * Returns an unsorted list of values in the `z` axis
 * @example z = []
 */
