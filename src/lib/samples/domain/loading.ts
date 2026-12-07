import { load, getDomain } from '@murithigeo/covjson/core';
import type { Grid } from 'coveragejson';

// The getDomain can automatically infer what domain you intend based on axes configuration
export const domain = await load<Grid>('/playground/coverages/grid-domain.covjson').then((dom) =>
	getDomain(dom)
);
