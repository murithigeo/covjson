import { getDomain, load } from '@murithigeo/covjson/core';
import type { Grid, Coverage } from 'coveragejson';

// Use the getDomain function when you have no idea what the `.domainType` value is
let grid = await load<Coverage<Grid>>('/playground/coverages/grid-tiled.covjson').then((cov) =>
	getDomain(cov.domain)
);

// The .clone method allows you to create a copy of the domain's properties such as `axes` and referencing before executing destructive properties
let clone = grid.clone(); // Changes such as referencing will not change values in `axes` etc
