import { CoverageCollection, type DataRow } from '@murithigeo/covjson/core';

// You can get a Collection using the new()=>CoverageCollection
let collection = new CoverageCollection({
	type: 'CoverageCollection',
	domainType: 'Point',
	coverages: []
});

// But if don't know whether the coverage contain string domains, use the CoverageCollection.load method
collection = await CoverageCollection.load({
	type: 'CoverageCollection',
	coverages: [
		{ type: 'Coverage', domain: '/playground/coverages/grid-domain-bng.covjson', ranges: {} }
	]
});

//!

/**
 * Dissimilar to Coverage's .query method, this method only allows you to pass a Position and all data is in the form
 * @returns {Array<Array<DataRow>>} with each coverage in the index having its own data array
 */
