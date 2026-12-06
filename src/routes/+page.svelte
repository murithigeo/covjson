<script lang="ts">
	import * as Item from '#lib/components/ui/item/index.ts';
	import { Badge } from '#lib/components/ui/badge/index.ts';
	import * as Card from '#lib/components/ui/card/index.ts';
	import * as CodeBlock from '#lib/components/ui/code-block/index.ts';
	const variant = 'outline';

	import { default as domainSample } from '#lib/samples/domain/core?raw';
	import rangesamples from '#lib/samples/range/index.ts';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import { LinkIcon } from '@lucide/svelte';
	const codeBlockOptions = { wrap: true, lineNumbers: true };
</script>

<div class="mx-auto flex max-w-2xl flex-col content-center gap-2">
	<Card.Root>
		<Card.Header>
			<Card.Title>Domain</Card.Title>
			<Card.Description></Card.Description>
		</Card.Header>
		<Card.Content>
			<blockquote
				cite="https://docs.ogc.org/cs/21-069r2/21-069r2.html#_f8265ab2-14e1-4a04-a447-7657292102c0:~:text=9%2E6%2E1%2E%C2%A0%20Domain%20Objects,-A"
			>
				<p>
					A domain object is a CoverageJSON object which defines a set of positions and their extent
					in one or more referencing systems
				</p>
				<p>
					<cite>OGC CoverageJSON v1.0</cite>
				</p>
			</blockquote>
		</Card.Content>
		<Card.Footer>
			<CodeBlock.Root>
				<CodeBlock.Header>
					<CodeBlock.Title>Domain Usage Exampes</CodeBlock.Title>
				</CodeBlock.Header>
				<CodeBlock.Content wrap lineNumbers code={domainSample}></CodeBlock.Content>
			</CodeBlock.Root>
		</Card.Footer>
	</Card.Root>
	<Card.Root>
		<Card.Header>
			<Card.Title>Range</Card.Title>
		</Card.Header>
		<Card.Content>
			<p>Implements the following NdArray objects as a unified class</p>
			<ul>
				<li>
					<p class="font-bold">NdArray</p>
					<blockquote
						cite="https://docs.ogc.org/cs/21-069r2/21-069r2.html#_f8265ab2-14e1-4a04-a447-7657292102c0:~:text=9%2E6%2E2%2E%C2%A0%20NdArray%20Objects,-A"
					>
						<p>
							A CoverageJSON object with the type "NdArray" is an NdArray object. It represents a
							multidimensional (>= 0D) array with named axes, encoded as a flat, one-dimensional
							JSON array in row-major order.
						</p>
						<p>NdArray<cite>OGC CoverageJSON v1.0</cite></p>
					</blockquote>
				</li>
				<li>
					<p class="font-bold">TiledNdArray</p>
					<blockquote
						cite="https://docs.ogc.org/cs/21-069r2/21-069r2.html#_57f9bc0e-3cd5-4c33-a213-4fbd9b3bfaf9:~:text=9%2E6%2E3%2E%C2%A0%20TiledNdArray%20Objects,-A"
					>
						<p>
							A CoverageJSON object with the type "TiledNdArray" is a TiledNdArray object. It
							represents a multidimensional (>= 1D) array with named axes that is split up into sets
							of linked NdArray documents. Each tileset typically covers a specific data access
							scenario, for example, loading a single time slice of a grid vs. loading a time series
							of a spatial subset of a grid.
						</p>
					</blockquote>
				</li>
			</ul>
		</Card.Content>
		<Card.Footer>
			<Tabs.Root value={Object.keys(rangesamples)[0]} class="w-full">
				<Tabs.List variant="line">
					{#each Object.keys(rangesamples) as value (value)}
						<Tabs.Trigger {value}>{value}</Tabs.Trigger>
					{/each}
					<Tabs.Trigger value="other-frameworks">Other Frameworks</Tabs.Trigger>
				</Tabs.List>
				{#each Object.entries(rangesamples) as [key, value] (key)}
					<Tabs.Content value={key}>
						{#if 'code' in value}
							<CodeBlock.Root>
								<CodeBlock.Content {...codeBlockOptions} code={value.code} />
							</CodeBlock.Root>
						{:else}
							<Tabs.Root value={Object.keys(value)[0]}>
								<Tabs.List variant="line">
									{#each Object.keys(value) as v (v)}
										<Tabs.Trigger value={v}>{v}</Tabs.Trigger>
									{/each}
								</Tabs.List>
								{#each Object.entries(value) as [k, v] (k)}
									<Tabs.Content value={k}>
										<CodeBlock.Root>
											<CodeBlock.Content {...codeBlockOptions} code={v.code} />
										</CodeBlock.Root>
									</Tabs.Content>
								{/each}
							</Tabs.Root>
						{/if}
					</Tabs.Content>
				{/each}
				<Tabs.Content value="other-frameworks">
					{@render OtherFrameworks()}
				</Tabs.Content>
			</Tabs.Root>
		</Card.Footer>
	</Card.Root>
	<Card.Root>
		<Card.Header>
			<Card.Title>Coverage Collection</Card.Title>
		</Card.Header>
		<Card.Content></Card.Content>
		<Card.Footer>
			<div class="space-x-2">
				<Badge {variant} href="/docs/coverage-collection#core">Core</Badge>
				<Badge {variant} href="/docs/coverage-collection#vanilla">Vanilla JS</Badge>
				<Badge {variant} href="/docs/coverage-collection#framework">Framework Integration</Badge>
			</div>
		</Card.Footer>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.Title>Parameter</Card.Title>
		</Card.Header>
		<Card.Content>
			<blockquote
				cite="https://docs.ogc.org/cs/21-069r2/21-069r2.html#_848e0786-20e2-4b65-a232-ebb02da2d387:~:text=Parameter%20objects%20represent%20metadata%20about%20the%20values%20of%20the%20coverage%20in%20terms%20of%20the%20observed%20property%20%28like%20water%20temperature%29%2C%20the%20units%2C%20and%20others"
			>
				<p>
					Parameter objects represent metadata about the values of the coverage in terms of the
					observed property (like water temperature), the units, and others.
				</p>
				<p><cite>OGC CoverageJSON v1.0</cite></p>
			</blockquote>
		</Card.Content>
		<Card.Footer>
			<Badge {variant} href="/docs/parameter#core">Core</Badge>
			<Badge {variant} href="/docs/parameter#vanilla">Vanilla</Badge>
			<Badge {variant} href="/docs/parameter#framework">Framework Integration</Badge>
		</Card.Footer>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Card.Title>Coverages</Card.Title>
		</Card.Header>
		<Card.Footer>
			<Badge {variant} href="/docs/coverage#core">Coverage (Core)</Badge>
			<Badge {variant} href="/docs/coverage#vanilla">Custom Element</Badge>
			<Badge {variant} href="/docs/coverage#framework">Framework Integration</Badge>
		</Card.Footer>
	</Card.Root>

	<Card.Root>
		<Card.Header>
			<Item.Title>Parameter Group</Item.Title>
		</Card.Header>
		<Card.Content>
			<blockquote
				cite="https://docs.ogc.org/cs/21-069r2/21-069r2.html#_f8265ab2-14e1-4a04-a447-7657292102c0:~:text=%7D-,9%2E4%2E%C2%A0%20ParameterGroup%20Objects"
			>
				<p>
					Parameter group objects represent logical groups of parameters, for example vector
					quantities.
				</p>
				<p><cite> OGC CoverageJSON 1.0 </cite></p>
			</blockquote>
		</Card.Content>
	</Card.Root>
	<Card.Root>
		<Card.Header>
			<Card.Title>Maplibre Integration</Card.Title>
			<Card.Description>How to use this app with <code>maplibre-gl</code></Card.Description>
		</Card.Header>
		<Card.Content></Card.Content>
	</Card.Root>
</div>

{#snippet OtherFrameworks()}
	<Item.Root>
		{#snippet child({ props })}
			<a href="https://svebcomponents.dev/server-rendering/" {...props}>
				<Item.Media variant="icon"><LinkIcon /></Item.Media>
				<Item.Content>
					<Item.Title>
						For other SSR integrations, see the SSR documentation on svebcomponents
					</Item.Title>
				</Item.Content>
			</a>
		{/snippet}
	</Item.Root>
{/snippet}

{#snippet NoteAboutSSR()}
	<p class="font-normal">You can skip setting this up if you dont support SSR</p>
{/snippet}
