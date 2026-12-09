import { Range } from '@murithigeo/covjson/core';
import data from './range.json5';

export const range = new Range(data, {
	// Supposing a query hits 0,0,1, then all ranges in that tileSet are retrieved
	eagerLoad: true
});

// Each pair of indices should be in the range  0<=x>=(range.shape[i]-1)
// If a pair is expected by the get function and is not available, then it is initialized as 0
let indices: Map<string, number> | number[] = new Map([
	['x', 11],
	['y', -1],
	['t', 1]
]);
// returns [1,0,9] where t=>0,y=>0,x=>9
indices = range._normalizeNamedIndices(indices);

// [1,0,9]=> Map{t=>1,y=>0,x=>9}
indices = range._nameNormalizedIndices(indices);

// Get a data value associated with a pair of indices
let value = await range.get(indices, {
	// Function to executed when a non-cached value is fetched
	// Only works for TiledNdArrays
	cb: (range) => {}
});
