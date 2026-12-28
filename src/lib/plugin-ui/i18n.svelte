<svelte:options customElement="covjson-i18n" />

<script lang="ts">
	import * as Table from '#lib/components/ui/table/index.js';
	import { I18N } from '#lib/core/index.js';
	import Css from './css/css.svelte';

	type Props = Record<'data', Record<string, I18N | CoverageJSON.I18N>>;

	let { data: d }: Props = $props();
	let data = $derived(Object.entries(d).map(([k, v]) => [k, new I18N(v)] as const));
</script>

<Css host={$host()} />
<Table.Root
	class="table-auto [&_td]:break-all [&_td]:whitespace-normal [&_th]:capitalize [&_th,&_td]:border [&_tr>:first-child]:whitespace-nowrap [&_tr>:first-child]:capitalize "
>
	<Table.Header>
		<Table.Row>
			<Table.Head>Field</Table.Head>
			<Table.Head>Language</Table.Head>
			<Table.Head>Value</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#each data as [field, i18n] (field)}
			{#each i18n as [lang, value], index (lang)}
				<Table.Row>
					{#if !index}
						<Table.Cell rowspan={i18n.size}>{field}</Table.Cell>
					{/if}
					<Table.Cell lang={navigator.language}>{i18n.getTagName(lang)}</Table.Cell>
					<Table.Cell {lang}>{value}</Table.Cell>
				</Table.Row>
			{/each}
		{/each}
	</Table.Body>
</Table.Root>
