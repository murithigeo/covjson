import { load, getDomain } from '@murithigeo/covjson/core';
import type { Grid } from 'coveragejson';

// The getDomain can automatically infer what domain you intend based on axes configuration
const domain = await load<Grid>('/playground/coverages/grid-domain.covjson').then((d) =>
	getDomain(d)
);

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
const subsettedDomain = domain.subset([33, -4, 42, 5]);

// Check if the subsetted Domain is undefined because if some axis indices do not meet the criteria, the result is undefined
if (subsettedDomain) {
	// Do something with the subsetted domain
}
