<script lang="ts">
	import { CoverageCollection } from '../../core';
	import Css from '../css.svelte';
	import type { CoverageProps } from '../types';
	import * as Card from '#lib/components/ui/card/index.ts';
	import * as Accordion from '#lib/components/ui/accordion/index.ts';
	import Parameter from '../parameter/parameter.svelte';
	import ParameterGroup from '../parameter-group.svelte';
	import Coverage from '../coverage/coverage.svelte';
	import { setCollectionCtx } from './ctx.svelte';

	/**
	 * Checklist
	 * How to receive updates without replacing whole array
	 */
	interface Props extends Pick<CoverageProps, 'axisNames' | 'colors' | 'selected'> {
		data: CoverageCollection | ReturnType<CoverageCollection['toJSON']>;
	}

	let { data, axisNames }: Props = $props();
	const ctx = setCollectionCtx();
	let collection = $derived.by(() => {
		if ('__' in data) return data;
		return new CoverageCollection(data, data.options);
	});
</script>

<Css host={$host()} />
<Card.Root>
	<Card.Content class="flex">
		<Accordion.Root type="multiple" value={['coverages']}>
			<Accordion.Item value="parameters">
				<Accordion.Trigger>Parameters [{collection.parameters.size}]</Accordion.Trigger>
				<Accordion.Content>
					<Accordion.Root type="multiple" class="**:data-[slot=accordion-item]:ml-2">
						{#each collection.parameters as [key, data] (key)}
							<Accordion.Item value={key}>
								<Accordion.Trigger>{key}</Accordion.Trigger>
								<Accordion.Content>
									<Parameter {data} {key} showTitle={false} />
								</Accordion.Content>
							</Accordion.Item>
						{/each}
					</Accordion.Root>
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="parametergroups" disabled={!collection.parameterGroups.length}>
				<Accordion.Trigger>Parameter Groups [{collection.parameterGroups.length}]</Accordion.Trigger
				>
				<Accordion.Content>
					<Accordion.Root
						type="multiple"
						value={[...Array(collection.parameterGroups.length).keys()].map((v) => v.toString())}
					>
						{#each collection.parameterGroups as data, i (i)}
							<Accordion.Item value={i.toString()}>
								<Accordion.Trigger>{data.id || '--'}</Accordion.Trigger>
								<Accordion.Content>
									<ParameterGroup {data} />
								</Accordion.Content>
							</Accordion.Item>
						{/each}
					</Accordion.Root>
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="coverages">
				<Accordion.Trigger>Coverages [{collection.coverages.length}]</Accordion.Trigger>
				<Accordion.Content>
					{#each collection.coverages as coverage (coverage.uuid)}
						<Coverage
							{coverage}
							{axisNames}
							colors={Object.fromEntries(ctx.colors)}
							show={{ parameters: false, parameterGroups: true }}
						/>
					{/each}
				</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	</Card.Content>
</Card.Root>
