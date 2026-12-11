<script lang="ts">
	import { getDomain } from '#lib/core/index.ts';
	import Range from '#lib/plugin-ui/range.svelte';
	import data from './range.json5';
	import domainobject from '../domain/domain.json5';
	import type { Grid } from 'coveragejson';
	const domain = getDomain<Grid>(domainobject);
</script>

<Range {data} key="FOO" resolver={(an, i) => domain.resolveAxisIdx(an, i, false)} />
