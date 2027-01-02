<script lang="ts">
	import { CoverageCollection, Parameter, Coverage } from '#lib/core/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import * as Accordion from '#lib/components/ui/accordion/index.ts';
	import ParameterComponent from '../parameter/parameter-component.svelte';
	import ParameterGroupComponent from '../parameter-group/parameter-group-component.svelte';
	import CoverageComponent from '../coverage/coverage-component.svelte';
	import type { DomainTypes } from 'coveragejson';
	import { SvelteMap, SvelteSet } from 'svelte/reactivity';
	import { makeIndicesReactive } from '../utils.svelte.ts';
	import type { CoverageCollectionProps } from './types';
	import type { RangeStatistics, Color, Config } from '../coverage/types';

	let { data, config: conf, axisNames }: CoverageCollectionProps = $props();
	let collection = $derived.by(() => {
		const collection = '__' in data ? data : new CoverageCollection(data);
		collection.coverages.forEach((cov, i) => (collection.coverages[i] = makeIndicesReactive(cov)));
		return collection;
	});
	let parameters = new SvelteMap<string, Parameter>();
	let stats = new SvelteMap<string, RangeStatistics & { count: SvelteSet<string> }>();
	let colors = new SvelteMap<string, Color>();
	let config = new SvelteMap<NonNullable<DomainTypes>, Config>();

	function setConfig(conf?: Record<NonNullable<DomainTypes>, Config>) {
		return Object.entries(conf ?? {}).forEach(([dt, conf]) =>
			config.set(dt as NonNullable<DomainTypes>, conf)
		);
	}
	function updateParameters(params: Map<string, Parameter>) {
		for (const [key, param] of params) {
			if (parameters.has(key)) continue;
			parameters.set(key, param);
		}
	}
	function getCurrentParameters(params: Map<string, Parameter>, coverages: Coverage[]) {
		const keys = new Set(coverages.flatMap((c) => [...c.parameters.keys()]));
		return new Map(params.entries().filter(([key]) => keys.has(key)));
	}
	function getCovIndicesKey(coverage: Coverage) {
		return coverage.uuid + coverage.indices.values().toArray().join(',');
	}
	$effect(() => setConfig(conf));
	$effect(() => updateParameters(collection.parameters));
	let currentParameters = $derived(getCurrentParameters(parameters, collection.coverages));
</script>

<Card.Root>
	<Card.Content>
		<Accordion.Root type="multiple" value={['coverages']}>
			<Accordion.Item value="parameters">
				<Accordion.Trigger>
					Parameters [{parameters.size}/{currentParameters.size}]
				</Accordion.Trigger>
				<Accordion.Content>
					<Accordion.Root type="multiple">
						{#each currentParameters as [key, data] (key)}
							<Accordion.Item value={key}>
								<Accordion.Trigger>{key}</Accordion.Trigger>
								<Accordion.Content>
									<ParameterComponent {data} {key} showTitle={false} stats={stats.get(key)} />
								</Accordion.Content>
							</Accordion.Item>
						{/each}
					</Accordion.Root>
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="parametergroups" disabled={!collection.parameterGroups.length}>
				<Accordion.Trigger>
					Parameter Groups [{collection.parameterGroups.length}]
				</Accordion.Trigger>
				<Accordion.Content>
					<Accordion.Root
						type="multiple"
						value={[...Array(collection.parameterGroups.length).keys()].map((v) => v.toString())}
					>
						{#each collection.parameterGroups as data, i (i)}
							<Accordion.Item value={i.toString()}>
								<Accordion.Trigger>{data.id || '--'}</Accordion.Trigger>
								<Accordion.Content>
									<ParameterGroupComponent {data} />
								</Accordion.Content>
							</Accordion.Item>
						{/each}
					</Accordion.Root>
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="coverages">
				<Accordion.Trigger>Coverages [{collection.coverages.length}]</Accordion.Trigger>
				<Accordion.Content>
					{#each collection.coverages as coverage (getCovIndicesKey(coverage))}
						<CoverageComponent
							data={coverage}
							colors={Object.fromEntries(colors.entries())}
							show={{ parameters: false, parameterGroups: true }}
							{axisNames}
							config={coverage.domain.domainType && config.get(coverage.domain.domainType)}
							referencing={collection.referencing}
						/>
					{/each}
				</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	</Card.Content>
</Card.Root>
