<svelte:options customElement="covjson-coveragecollection" />

<script lang="ts">
	import { CoverageCollection } from '../../core';
	import Css from '../css/css.svelte';
	import * as Card from '#lib/components/ui/card/index.ts';
	import * as Accordion from '#lib/components/ui/accordion/index.ts';
	import Parameter from '../parameter/parameter.svelte';
	import ParameterGroup from '../parameter-group.svelte';
	import Coverage, { type CoverageProps } from '../coverage/coverage.svelte';
	import { CollectionCtx, setCollectionCtx } from './ctx.svelte';
	import type { Config } from '../types';
	import type { DomainTypes } from 'coveragejson';

	/**
	 * Checklist
	 * How to receive updates without replacing whole array
	 */
	interface Props extends Pick<CoverageProps, 'colors' | 'axisNames'> {
		data: CoverageCollection | ReturnType<CoverageCollection['toJSON']>;
		config?: Record<NonNullable<DomainTypes>, Config>;
	}

	let { data, config, axisNames }: Props = $props();
	const ctx = setCollectionCtx(new CollectionCtx());
	let collection = $derived.by(() => {
		if ('__' in data) return data;
		return new CoverageCollection(data, data.options);
	});
	$effect(() => ctx.setData(collection));
</script>

<Css host={$host()} />
<Card.Root>
	<Card.Content>
		<Accordion.Root type="multiple" value={['coverages']}>
			<Accordion.Item value="parameters">
				<Accordion.Trigger>Parameters [{ctx.parameters.size}]</Accordion.Trigger>
				<Accordion.Content>
					<Accordion.Root type="multiple" class="**:data-[slot=accordion-item]:ml-2">
						{#each ctx.parameters as [key, data] (key)}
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
				<Accordion.Trigger>Coverages [{ctx.coverages.length}]</Accordion.Trigger>
				<Accordion.Content>
					{#each ctx.coverages as coverage (coverage.uuid)}
						<Coverage
							data={coverage}
							colors={Object.fromEntries(ctx.colors)}
							show={{ parameters: false, parameterGroups: true }}
							{axisNames}
							config={coverage.domain.domainType && config?.[coverage.domain.domainType]}
							referencing={collection.referencing}
						/>
					{/each}
				</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	</Card.Content>
</Card.Root>
