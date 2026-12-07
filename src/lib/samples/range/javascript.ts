import { Range } from '@murithigeo/covjson/core';

export const range = new Range(
	{
		type: 'TiledNdArray',
		dataType: 'integer',
		axisNames: ['t', 'y', 'x'],
		shape: [2, 5, 10],
		tileSets: [
			{
				tileShape: [null, 2, 3],
				urlTemplate: '/playground/coverages/grid-tiled/a/{y}-{x}.covjson'
			},
			{
				tileShape: [1, null, null],
				urlTemplate: '/playground/coverages/grid-tiled/b/{t}.covjson'
			},
			{
				tileShape: [null, null, null],
				urlTemplate: '/playground/coverages/grid-tiled/c/all.covjson'
			}
		]
	},
	{
		// Supposing a query hits 0,0,1, then all ranges in that tileSet are retrieved
		eagerLoad: true
	}
);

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
