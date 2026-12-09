<script lang="ts">
	import coverage from './coverage.json5';

	let indices = $state<Map<string, number>>();
</script>

<covjson-coverage
	id="my-element"
	{coverage}
	// Each key should be UPPERCASE and have a member object which has a "default" color string
	colors={{}}
	// Refer to the `Choosing Chart Axes Config` tab
	config={{}}
	// Which specific indices to load. If undefined, all values of the .config are loaded
	axisNames={{}}
	// Only load/visualize specific ranges
	selected={['FOO']}
	// The text to show in the `title` and/or `description` slots
	// Pass {key:"<>"} if the property exists on the coverage and {value:"Literal"} when you have a specific value in mind
	labels={{ title: { value: 'Some Coverage' }, description: { key: '' } }}
	// Listen on what tooltip indices are currently highlighted
	on-indices-change={(idx) => (indices = idx)}
>
</covjson-coverage>
