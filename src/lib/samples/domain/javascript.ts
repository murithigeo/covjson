import { load, getDomain } from '@murithigeo/covjson/core';
import type { Grid } from 'coveragejson';

// The getDomain can automatically infer what domain you intend based on axes configuration
const domain = await load<Grid>('/playground/coverages/grid-domain.covjson').then((d) =>
	getDomain(d)
);

//!

// Subsetting allows you to get a slice of a much larger CoverageJSON document
const subsettedDomain = domain.subset([33, -4, 42, 5]); // You can pass a Bounding Box or pass

// Check if the subsetted Domain is undefined because if some axis indices do not meet the criteria, the result is undefined
if (subsettedDomain) {
	// Do something with the subsetted domain
}
