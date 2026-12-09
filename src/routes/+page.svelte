<script lang="ts">
	import * as Card from '#lib/components/ui/card/index.ts';
	import rangesamples from '#lib/samples/range/index.ts';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import CodeSnippet from '#lib/site/CodeSnippet.svelte';
	import integrations from '#lib/samples/integrations/index.ts';
	import coverageSamples from '#lib/samples/coverage/index.ts';
	import type { Samples } from '#lib/samples/index.ts';
	import domainSamples from '#lib/samples/domain/index.ts';
	import collectionSamples from '#lib/samples/collection/index.ts';
	import parameterSamples from '#lib/samples/parameter/index.ts';
	import i18nSamples from '#lib/samples/i18n/index.ts';
	import pGroupSamples from '#lib/samples/parameter-group/index.ts';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import { Streamdown } from 'svelte-streamdown';
	import type { Sample } from '../lib/samples';
	import MarkdownToCode from '#lib/site/MarkdownToCode.svelte';

	const variant = 'secondary';
	const cardClass = 'max-w-sm w-full';
</script>

<div class="mx-auto grid max-w-3xl grid-cols-1 gap-2 space-y-2 md:grid-cols-2">
	<Card.Root id="domain" class={cardClass}>
		<Card.Header>
			<Card.Title>Domain</Card.Title>
			<Card.Description
				>A domain object is a CoverageJSON object which defines a set of positions and their extent
				in one or more referencing systems</Card.Description
			>
			<Card.Action>
				<Badge {variant}>CoverageJSON</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			{@render Code({ samples: domainSamples })}
		</Card.Content>
	</Card.Root>
	<Card.Root id="range" class={cardClass}>
		<Card.Header>
			<Card.Title>Range</Card.Title>
			<Card.Description>
				Implements the: &nbsp; <br />&emsp; <strong>NdArray</strong>, a multidimensional (>= 0D)
				array with named axes, encoded as a flat, one-dimensional JSON array in row-major order.
				<br />&emsp;<strong>TiledNdArray</strong>, a multidimensional (>= 1D) array with named axes
				that is split up into sets of linked NdArray documents. Each tileset typically covers a
				specific data access scenario, for example, loading a single time slice of a grid vs.
				loading a time series of a spatial subset of a grid.
			</Card.Description>
			<Card.Action>
				<Badge {variant}>CoverageJSON</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			{@render Code({ samples: rangesamples })}
		</Card.Content>
	</Card.Root>
	<Card.Root id="coverage-collection" class={cardClass}>
		<Card.Header>
			<Card.Title>Coverage Collection</Card.Title>
			<Card.Description
				>Contains multiple coverages often sharing the same Referencing and Parameter metadata</Card.Description
			>
			<Card.Action>
				<Badge {variant}>CoverageJSON</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			{@render Code({ samples: collectionSamples })}
		</Card.Content>
	</Card.Root>

	<Card.Root id="coverage" class={cardClass}>
		<Card.Header>
			<Card.Title>Coverage</Card.Title>
			<Card.Description
				>Combines the <a href="#domain">Domain</a>, <a href="#parameter">Parameter</a>,
				<a href="#range">Range</a> CoverageJSON Documents into a structure capable of describing environmental
				values
			</Card.Description>
			<Card.Action>
				<Badge {variant}>CoverageJSON</Badge>
			</Card.Action>
		</Card.Header>

		<Card.Content>
			{@render Code({ samples: coverageSamples })}
		</Card.Content>
	</Card.Root>
	<Card.Root id="i18n" class={cardClass}>
		<Card.Header>
			<Card.Title>I18N</Card.Title>
			<Card.Description
				>An i18n object represents a string in multiple languages where each key is a language tag
				as defined in BCP 47, and the value is the string in that language.
			</Card.Description>
			<Card.Action>
				<Badge {variant}>Internationalization</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			{@render Code({ samples: i18nSamples })}
		</Card.Content>
	</Card.Root>
	<Card.Root id="parameter" class={cardClass}>
		<Card.Header>
			<Card.Title>Parameter</Card.Title>
			<Card.Description
				>Parameter objects represent metadata about the values of the coverage in terms of the
				observed property (like water temperature), the units, and others.</Card.Description
			>
			<Card.Action>
				<Badge {variant}>Metadata</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			{@render Code({ samples: parameterSamples })}
		</Card.Content>
	</Card.Root>

	<Card.Root id="parameter-group" class={cardClass}>
		<Card.Header>
			<Card.Title>Parameter Group</Card.Title>
			<Card.Description
				>Parameter group objects represent logical groups of parameters, for example vector
				quantities.</Card.Description
			>
			<Card.Action>
				<Badge {variant}>Metadata</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			{@render Code({ samples: pGroupSamples })}
		</Card.Content>
	</Card.Root>
	<Card.Root id="integrations">
		<Card.Header>
			<Card.Title>Integrations</Card.Title>
			<Card.Description>How to use this library with other libraries</Card.Description>
			<Card.Action>
				<Badge {variant}>Integrations</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			{@render Code({ samples: integrations })}
		</Card.Content>
	</Card.Root>
	<Card.Root id="credit">
		<Card.Header>
			<Card.Title>Credit</Card.Title>
			<Card.Description>Tomorrow comes.</Card.Description>
			<Card.Action>
				<Badge {variant}>Misc</Badge>
			</Card.Action>
		</Card.Header>
		<Card.Content>
			<p>Tomorrow comes.</p>
			<p class="font-medium">
				The following projects use the foundations set in the following projects:
			</p>
			<ul class="flex w-full flex-wrap gap-2">
				<li><a href="https://github.com/Reading-eScience-Centre/covutils">covutils</a></li>
				<li>
					<a href="https://github.com/Reading-eScience-Centre/leaflet-coverage">leaflet-coverage</a>
				</li>
				<li>
					<a href="https://github.com/Reading-eScience-Centre/covjson-reader">covjson-reader</a>
				</li>
			</ul>
			<p>
				I started working on this project towards the latter half of 2025. At the end of August
				2025, I was trying to modernize the aforementioned projects but my computer died before I
				made a single commit.
				<br />By the time my sister gave me her laptop as a loaner, I had stopped understanding the
				code and how to came together. So I started this project instead. So a year later, this is
				the result.
			</p>
		</Card.Content>
	</Card.Root>
</div>

{#snippet Code({ samples }: { samples: Samples })}
	{@const cclass =
		'flex w-full max-w-full min-w-0 scrollbar-thin justify-start gap-2 overflow-x-auto overflow-y-hidden'}
	<Tabs.Root value={Object.keys(samples)[0]} class="w-full">
		<Tabs.List variant="line" class={cclass}>
			{#each Object.keys(samples) as value (value)}
				<Tabs.Trigger {value}>{value}</Tabs.Trigger>
			{/each}
		</Tabs.List>
		{#each Object.entries(samples) as [key, value] (key)}
			<Tabs.Content value={key}>
				{#if 'code' in value}
					{@render RenderSample(value, key)}
				{:else}
					<Tabs.Root value={Object.keys(value)[0]}>
						<Tabs.List variant="line" class={cclass}>
							{#each Object.keys(value) as v (v)}
								<Tabs.Trigger value={v}>{v}</Tabs.Trigger>
							{/each}
						</Tabs.List>
						{#each Object.entries(value) as [k, v] (k)}
							<Tabs.Content value={k}>
								{@render RenderSample(v, k)}
							</Tabs.Content>
						{/each}
					</Tabs.Root>
				{/if}
			</Tabs.Content>
		{/each}
	</Tabs.Root>
{/snippet}

{#snippet RenderSample(sample: Sample, key: string)}
	{#if sample.lang === 'md'}
		<Streamdown
			content={sample.code}
			controls={false}
			components={{ code: MarkdownToCode }}
			renderHtml
		/>
	{:else}
		<CodeSnippet {...sample} title={sample.title || key} />
	{/if}
{/snippet}

<style>
	a {
		text-decoration-line: underline;
	}
</style>
