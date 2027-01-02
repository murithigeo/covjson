<script lang="ts">
	import * as Item from '#lib/components/ui/item/index.js';
	import type { ObservedProperty } from '#lib/core/index.js';
	import I18N from '../i18n/i18n-component.svelte';

	interface Props {
		data: ObservedProperty;
	}
	let { data }: Props = $props();
	let label = $derived(data.label);
	let description = $derived(data.description);

	let title = $derived.by(() => {
		if (data.id) return { lang: undefined, value: data.id };
		if (label.size) return label.query()!;
		return {
			lang: undefined,
			value: '--'
		};
	});
</script>

<div class="flex flex-col space-y-2">
	<Item.Root>
		<Item.Content>
			<Item.Title lang={title.lang}>
				{#if URL.canParse(title.value)}
					<a href={title.value} class="flex w-full flex-wrap underline">{title.value}</a>
				{:else}
					{title.value}
				{/if}
			</Item.Title>
			{const desc = $derived(description.query())}
			{#if desc}
				<Item.Description lang={desc.lang}>{desc.value}</Item.Description>
			{/if}
		</Item.Content>
	</Item.Root>
	<I18N data={{ label: label.toJSON(), description: description.toJSON() }} />
</div>
