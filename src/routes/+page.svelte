<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
	import rangesamples from '#lib/samples/range/index.ts';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import CodeSnippet from '#lib/site/CodeSnippet.svelte';
	import maplibreSamples from '#lib/samples/maplibre/index.ts';
	import coverageSamples from '#lib/samples/coverage/index.ts';
	import type { Samples } from '#lib/samples/index.ts';
	import domainSamples from '#lib/samples/domain/index.ts';
	import collectionSamples from '#lib/samples/collection/index.ts';
	import parameterSamples from '#lib/samples/parameter/index.ts';
	import i18nSamples from '#lib/samples/i18n/index.ts';
	import pGroupSamples from '#lib/samples/parameter-group/index.ts';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	const variant = 'default';
</script>

<div class="mx-auto flex max-w-2xl flex-col content-center items-center gap-2">
	<section id="toc"></section>
	<section id="coveragejson" class="w-full content-center items-center">
		<Badge {variant}>CoverageJSON Documents</Badge>
		<Card.Root id="domain">
			<Card.Header>
				<Card.Title>Domain</Card.Title>
				<Card.Description
					>A domain object is a CoverageJSON object which defines a set of positions and their
					extent in one or more referencing systems</Card.Description
				>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: domainSamples })}
			</Card.Content>
		</Card.Root>
		<Card.Root id="range">
			<Card.Header>
				<Card.Title>Range</Card.Title>
				<Card.Description>
					Implements the: &nbsp; <br /> An <strong>NdArray</strong> is a multidimensional (>= 0D)
					array with named axes, encoded as a flat, one-dimensional JSON array in row-major order.
					<br />While a <strong>TiledNdArray</strong> is a multidimensional (>= 1D) array with named axes
					that is split up into sets of linked NdArray documents. Each tileset typically covers a specific
					data access scenario, for example, loading a single time slice of a grid vs. loading a time
					series of a spatial subset of a grid.
				</Card.Description>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: rangesamples })}
			</Card.Content>
		</Card.Root>
		<Card.Root id="coverage-collection">
			<Card.Header>
				<Card.Title>Coverage Collection</Card.Title>
				<Card.Description
					>Contains multiple coverages often sharing the same Referencing and Parameter metadata</Card.Description
				>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: collectionSamples })}
			</Card.Content>
		</Card.Root>

		<Card.Root id="coverage">
			<Card.Header>
				<Card.Title>Coverage</Card.Title>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: coverageSamples })}
			</Card.Content>
		</Card.Root>
	</section>

	<section id="metadata">
		<Badge {variant}>Metadata</Badge>
		<Card.Root id="parameter">
			<Card.Header>
				<Card.Title>Parameter</Card.Title>
				<Card.Description
					>Parameter objects represent metadata about the values of the coverage in terms of the
					observed property (like water temperature), the units, and others.</Card.Description
				>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: parameterSamples })}
			</Card.Content>
		</Card.Root>
		<Card.Root id="i18n">
			<Card.Header>
				<Card.Title>I18N</Card.Title>
				<Card.Description
					>An i18n object represents a string in multiple languages where each key is a language tag
					as defined in BCP 47, and the value is the string in that language. The special language
					tag "und" can be used to identify a value whose language is unknown or undetermined.</Card.Description
				>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: i18nSamples })}
			</Card.Content>
		</Card.Root>
		<Card.Root id="parameter-group">
			<Card.Header>
				<Card.Title>Parameter Group</Card.Title>
				<Card.Description
					>Parameter group objects represent logical groups of parameters, for example vector
					quantities.</Card.Description
				>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: pGroupSamples })}
			</Card.Content>
		</Card.Root>
	</section>
	<section id="integrations">
		<Badge {variant}>Integrations</Badge>
		<Card.Root id="maplibre">
			<Card.Header>
				<Card.Title><h3>Maplibre Integration</h3></Card.Title>
				<Card.Description
					>How to use this library with <strong>maplibre-gl</strong></Card.Description
				>
			</Card.Header>
			<Card.Content>
				{@render Code({ samples: maplibreSamples })}
			</Card.Content>
		</Card.Root>
	</section>
	<div id="credit"></div>
	<div id="conformsTo"></div>
</div>
{#snippet Code({ samples }: { samples: Samples })}
	<Tabs.Root value={Object.keys(samples)[0]} class="w-full">
		<Tabs.List variant="line">
			{#each Object.keys(samples) as value (value)}
				<Tabs.Trigger {value}>{value}</Tabs.Trigger>
			{/each}
		</Tabs.List>
		{#each Object.entries(samples) as [key, value] (key)}
			<Tabs.Content value={key}>
				{#if 'code' in value}
					<CodeSnippet {...value} />
				{:else}
					<Tabs.Root value={Object.keys(value)[0]}>
						<Tabs.List variant="line">
							{#each Object.keys(value) as v (v)}
								<Tabs.Trigger value={v}>{v}</Tabs.Trigger>
							{/each}
						</Tabs.List>
						{#each Object.entries(value) as [k, v] (k)}
							<Tabs.Content value={k}>
								<CodeSnippet {...v} />
							</Tabs.Content>
						{/each}
					</Tabs.Root>
				{/if}
			</Tabs.Content>
		{/each}
	</Tabs.Root>
{/snippet}
