<script lang="ts">
	import * as Table from '#lib/components/ui/table/index.js';
	import type { Category } from '#lib/core/parameters.js';
	import ColorSwatch from '../common/colour-swatch.svelte';
	import type { Frequencies } from '../types.js';
	import type { Color } from '#lib/plugin-ui/coverage/coverage.svelte';

	interface Props {
		data: Category[];
		color?: Color<string>;
		/**
		 * The count of each category
		 */
		frequencies?: Frequencies;
	}
	let { data: categories, color, frequencies }: Props = $props();
	let showcolor = $derived(color && Object.keys(color).length > 1);
</script>

<Table.Root class="table-auto [&_td]:break-all [&_td]:whitespace-normal [&_td,&_th]:border">
	<Table.Caption>Category Internationalization</Table.Caption>
	<Table.Header>
		<Table.Row>
			{#if showcolor}
				<Table.Head></Table.Head>
			{/if}
			<Table.Head>Id</Table.Head>
			{#if frequencies}
				<Table.Head>n</Table.Head>
			{/if}
			<Table.Head>Scope</Table.Head>
			<Table.Head>Language</Table.Head>
			<Table.Head>Value</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body>
		{#if categories}
			{#each categories as { id, label, description } (id)}
				{const rowspan = $derived(label.size + description.size)}
				{#each label as [lang, value], i (lang)}
					<Table.Row>
						{#if i === 0}
							{#if showcolor}
								<Table.Cell {rowspan} class="rounded-full">
									<ColorSwatch color={color?.[id] ?? color?.default} />
								</Table.Cell>
							{/if}
							<Table.Cell {rowspan}>{id}</Table.Cell>
							{#if frequencies}
								<Table.Cell {rowspan}>{frequencies?.[id] ?? 0}</Table.Cell>
							{/if}
							<Table.Cell rowspan={label.size} class="whitespace-nowrap">Label</Table.Cell>
						{/if}
						<Table.Cell>{label.getTagName(lang)}</Table.Cell>
						<Table.Cell {lang}>{value}</Table.Cell>
					</Table.Row>
				{/each}

				{#each description as [lang, value], i (lang)}
					<Table.Row>
						{#if i === 0}
							<Table.Cell rowspan={description.size} class="whitespace-normal">
								Description
							</Table.Cell>
						{/if}
						<Table.Cell>{description.getTagName(lang)}</Table.Cell>
						<Table.Cell {lang}>{value}</Table.Cell>
					</Table.Row>
				{/each}
			{/each}
		{/if}
	</Table.Body>
</Table.Root>
