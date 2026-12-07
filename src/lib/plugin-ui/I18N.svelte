<svelte:options customElement="covjson-locale-table" />

<script lang="ts">
	import * as Table from '#lib/components/ui/table/index.js';
	import { I18N } from '#lib/core/index.js';
	import { cn } from 'cn';
	import Css from './css.svelte';

	type Props = Record<'data', Record<string, I18N | CoverageJSON.I18N>>;

	let { data: d }: Props = $props();
	let data = $derived(Object.entries(d).map(([k, v]) => [k, new I18N(v)] as const));
	const cellStyle = 'border break-all whitespace-normal';
</script>

<Css host={$host()} />
<Table.Root class="table-auto">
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
						<Table.Cell class={cn(cellStyle, 'whitespace-nowrap capitalize')} rowspan={i18n.size}
							>{field}</Table.Cell
						>
					{/if}
					<Table.Cell class={cn(cellStyle, '')}>{i18n.getTagName(lang)}</Table.Cell>
					<Table.Cell {lang} class={cn(cellStyle, '')}>{value}</Table.Cell>
				</Table.Row>
			{/each}
		{/each}
	</Table.Body>
</Table.Root>
