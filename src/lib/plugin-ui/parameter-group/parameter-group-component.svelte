<script lang="ts">
	import ObservedProperty from '../common/observed-property.svelte';
	import I18N from '../i18n/i18n-component.svelte';
	import * as Accordion from '#lib/components/ui/accordion/index.js';
	import { ParameterGroup } from '#lib/core/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import type { ParameterGroupProps } from './types';

	let { data: pGroup, onMemberClick }: ParameterGroupProps = $props();
	let data = $derived('__' in pGroup ? pGroup : new ParameterGroup(pGroup));
</script>

<Card.Root class="w-full">
	<Card.Header>
		<Card.Title>{data.id || data.label.query()?.value || 'No Id Available'}</Card.Title>
		<Card.Description class="flex flex-row flex-wrap gap-2">
			{#each data.members as member, i (i)}<Badge
					variant="outline"
					href="#parameter-{member}"
					onclick={() => onMemberClick?.(member)}
				>
					{member}
				</Badge>{/each}
		</Card.Description>
	</Card.Header>
	<Card.Content>
		<Accordion.Root type="multiple" value={['internationalization', 'observedProperty']}>
			<Accordion.Item value="i18n">
				<Accordion.Trigger>Internationalization</Accordion.Trigger>
				<Accordion.Content>
					<I18N data={{ label: data.label.toJSON(), description: data.description.toJSON() }} />
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="observedProperty" disabled={!data.observedProperty}>
				<Accordion.Trigger>Observed Property</Accordion.Trigger>
				<Accordion.Content>
					{#if data.observedProperty}
						<ObservedProperty data={data.observedProperty} />
					{/if}
				</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	</Card.Content>
</Card.Root>
