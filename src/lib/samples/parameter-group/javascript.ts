import { ParameterGroup } from '@murithigeo/covjson/core';

const group = new ParameterGroup({
	type: 'ParameterGroup',
	// All members are capitalized
	members: ['FOO', 'Bar'],
	label: {
		en: 'Grouping Parameters'
	}
});

// For the observedProperty member, see the #parameter
