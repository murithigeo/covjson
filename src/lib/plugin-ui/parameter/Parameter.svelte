<svelte:options customElement="covjson-parameter" />

<script lang="ts">
	import { Parameter } from '#lib/core/index.js';
	import I18N from '../i18n.svelte';
	import ObservedProperty from '../common/observed-property.svelte';
	import * as Accordion from '#lib/components/ui/accordion/index.js';
	import * as Item from '#lib/components/ui/item/index.js';
	import { Badge, type BadgeVariant } from '#lib/components/ui/badge/index.js';
	import { Label } from '#lib/components/ui/label/index.js';
	import CategoryTable from './category-table.svelte';
	import Stats from './statistics.svelte';
	import * as Card from '#lib/components/ui/card/index.js';
	import Colour from '../common/colour-swatch.svelte';
	import type { RangeStatistics, ParameterColor } from '../types';
	import Css from '../css/css.svelte';

	interface Props {
		data: Parameter | ReturnType<Parameter['toJSON']>;
		stats?: RangeStatistics;
		color?: ParameterColor<string>;
		showTitle?: boolean;
		key?: string;
	}
	let { data, stats, color, showTitle = true, key }: Props = $props();
	let parameter = $derived('__' in data ? data : new Parameter(data, data.key || key));
	let dataType = $derived(parameter._properties['data-type'] ?? stats?.['data-type']);
	const variant: BadgeVariant = 'outline';
</script>

<Css host={$host()} />
<Card.Root id="parameter-{parameter.key ?? key}" class="w-full">
	<Card.Header>
		<Card.Title class="flex flex-row space-x-2">
			{#if showTitle}
				<Label>{parameter.key}</Label>
			{/if}
			{#if dataType}
				<Badge {variant}>{dataType}</Badge>
			{/if}
			{#if parameter.unit?.symbol?.value}
				<Badge {variant} class="flex flex-col content-center items-center"
					>{parameter.unit.symbol.value}</Badge
				>
			{/if}
			<Colour color={color?.default} />
		</Card.Title>
	</Card.Header>
	<Card.Content>
		<Accordion.Root type="multiple" value={['stats', 'internationalization']}>
			{#if stats}
				<Accordion.Item value="stats">
					<Accordion.Trigger>Statistics</Accordion.Trigger>
					<Accordion.Content>
						<Stats {...stats} class="grid grid-cols-2 gap-1" />
					</Accordion.Content>
				</Accordion.Item>
			{/if}
			<Accordion.Item
				value="internationalization"
				disabled={!(parameter.label.size + parameter.description.size)}
			>
				<Accordion.Trigger>Internationalization</Accordion.Trigger>
				<Accordion.Content
					>{#if parameter.label.size + parameter.description.size}
						<I18N
							data={{
								label: parameter.label,
								description: parameter.description
							}}
						/>{/if}</Accordion.Content
				>
			</Accordion.Item>
			<Accordion.Item value="unit" disabled={!parameter.unit}>
				<Accordion.Trigger>Unit</Accordion.Trigger>
				<Accordion.Content class="flex-col space-y-2">
					{#if parameter.unit?.symbol}
						<Item.Root>
							<Item.Content>
								<Item.Title lang="en"><Label>{parameter.unit.symbol.value}</Label></Item.Title>
								<Item.Description>
									{#if parameter.unit.symbol?.type}
										<a href={parameter.unit.symbol.type}>{parameter.unit.symbol.type}</a>
									{:else}
										No Serialization Scheme
									{/if}
								</Item.Description>
							</Item.Content>
						</Item.Root>
					{/if}
					{#if parameter.unit?.label}
						<I18N data={{ label: parameter.unit.label }} />
					{/if}
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="observedProperty">
				<Accordion.Trigger disabled={!parameter.observedProperty}
					>Observed Property</Accordion.Trigger
				>
				<Accordion.Content>
					{#if parameter.observedProperty}
						<!-- Why if? -->
						<ObservedProperty data={parameter.observedProperty} />
					{/if}
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="categoryEncoding" disabled={!parameter.observedProperty.categories}>
				<Accordion.Trigger>Category Encoding</Accordion.Trigger>
				<Accordion.Content>
					{#if parameter.observedProperty.categories}
						<CategoryTable
							{color}
							data={parameter.observedProperty.categories}
							frequencies={stats?.frequency}
						/>
					{/if}
				</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	</Card.Content>
</Card.Root>
