import { coverage } from './loading';

/**
 *
 */
// The .getData allows you to get one row of data values
// Pass a LngLat pair or use previously computed indices
const ref = new Map<string, number>().set('x', 0).set('y', 0);
// {x:0,y:0,t:0}
const data = await coverage.getData(ref, {
	// Only load these ranges
	ranges: ['FOO']
});
