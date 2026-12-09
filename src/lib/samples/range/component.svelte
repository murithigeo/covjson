<script lang="ts">
	import data from './range.json5';
	import domainobject from '../domain/domain.json5';
	import { getDomain } from '@murithigeo/covjson/core';
	import type { Grid } from 'coveragejson';
	const domain = getDomain<Grid>(domainobject);
	/**
	 * Nothing fancy, just renders a table
	 * For usage as an embedded component see src/lib/plugin-ui/coverage/data-view.svelte
	 */
</script>

<covjson-range
	// Passing a Range will load every single axis combination asynchronously
	{data}
	// The key of the range in a Ranges object
	key="FOO"
	// The sizes of axes for the data
	// Can be undefined if NdArray or Range is provided else best to provide it
	axesSize={undefined}
	// The max size of data rows expected. If undefined, this is inferred from the Range
	totalSize={undefined}
	// Indicates that each data row may have an additional property `{key}:cat` which contains the values actual class
	categoric={false}
	// Get the actual value of the index
	resolver={(axisName, index) => domain.resolveAxisIndex(axisName, index)}
>
</covjson-range>
