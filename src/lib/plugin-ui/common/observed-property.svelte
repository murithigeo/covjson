<script lang="ts">
	import * as Item from '#lib/components/ui/item/index.js';
	import type { ObservedProperty } from '#lib/core/index.js';
	import type { ClassValue } from 'clsx';
	import I18N from '../i18n.svelte';
	import { cn } from 'cn';

	interface Props {
		data: ObservedProperty;
		class?: ClassValue;
	}
	let { data, class: className }: Props = $props();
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

<div class={cn('flex flex-col space-y-2', className)}>
	<Item.Root>
		<Item.Content>
			<Item.Title lang={title.lang}>
				{#if URL.canParse(title.value)}
					<a href={title.value} class="flex w-full flex-wrap underline">{title.value}</a>
				{:else}
					{title.value}
				{/if}
			</Item.Title>
			{@const desc = description.query()};
			{#if desc}
				<Item.Description lang={desc.lang}>{desc.value}</Item.Description>
			{/if}
		</Item.Content>
	</Item.Root>
	<I18N data={{ label, description }} />
</div>
