import { Parameter } from '@murithigeo/covjson/core';

export const parameter = new Parameter({
	type: 'Parameter',
	description: {
		en: 'Land Cover according to xyz classification'
	},
	observedProperty: {
		id: 'http://example.com/landcover',
		label: {
			en: 'XYZ Land Cover'
		},
		categories: [
			{
				id: 'http://example.com/landcover/categories/grass',
				label: {
					en: 'Grass'
				},
				description: {
					en: 'Very green grass.'
				}
			},
			{
				id: 'http://example.com/landcover/categories/rocks',
				label: {
					en: 'Rock'
				},
				description: {
					en: 'Just rocks.'
				}
			}
		]
	},
	categoryEncoding: {
		'http://example.com/landcover/categories/grass': 1,
		'http://example.com/landcover/categories/rocks': 2
	}
});
