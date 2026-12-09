<script lang="ts">
	import data from './coverage.json5';
	import { Coverage as Cov } from '#lib/core/index.ts';
	import Coverage from '#lib/plugin-ui/coverage/coverage.svelte';

	let coverage = new Cov(data);
</script>

<Coverage {coverage} />
