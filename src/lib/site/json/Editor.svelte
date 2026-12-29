<script module lang="ts">
	export interface EditorFile {
		name: string;
		url: string;
	}
	export interface EditorFolder {
		[x: string]: string | CovJsonData;
	}
</script>

<script lang="ts">
	import FileTreeNode, { type FileNode } from '#lib/components/file-tree-node.svelte';
	import * as Card from '#lib/components/ui/card/index.ts';
	import type { NdArray, CoverageJSON } from 'coveragejson';
	import preloads from '../data';
	import { SvelteMap } from 'svelte/reactivity';
	import { Input } from '#lib/components/ui/input/index.ts';
	import * as Tabs from '#lib/components/ui/tabs/index.ts';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as ButtonGroup from '#lib/components/ui/button-group/index.ts';
	import { ChartSplineIcon, FileBracesIcon, LinkIcon, SaveIcon } from '@lucide/svelte';
	import * as Accordion from '#lib/components/ui/accordion/index.ts';
	import { load } from '#lib/core/index.ts';
	import JsonEditor from '../JsonEditor.svelte';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';

	type CovJsonData = Exclude<CoverageJSON, NdArray>;

	type Data = Record<string, string | CovJsonData>;

	interface Props {
		data: CovJsonData;
	}

	let { data = $bindable() }: Props = $props();
	let cache = new SvelteMap<string, Data>(Object.entries(preloads));

	function filesFromCache(data: typeof cache): FileNode[] {
		return data
			.entries()
			.toArray()
			.map(([name, files]) => ({
				name,
				type: 'folder',
				path: name,
				children: Object.entries(files).map(([filename]): FileNode => ({
					type: 'file',
					name: `${filename}.covjson`,
					path: toPath(name, filename)
				}))
			}));
	}
	const toPath = (folder: string, name: string) => `${folder}/${name}`;
	let files = $derived(filesFromCache(cache));
	const defaultPath = () => {
		const [folder] = Object.keys(preloads);
		const [name] = Object.keys(Object.values(preloads)[0]);
		return toPath(folder, name);
	};

	let selected = $state(defaultPath());
	const setValue = (path: string) => {
		const [folder, file] = path.split('/');
		const value_ = cache.get(folder)?.[file];
		if (!value_) return;
		if (typeof value_ === 'string') {
			load<CovJsonData>(value_).then((d) => {
				data = d;
			});
		} else data = value_;
	};
	$effect(() => setValue(selected));
	async function parseInput(val: string | FileList | undefined) {
		if (typeof val === 'string') return load<CovJsonData>(val);
		return val
			?.item(0)
			?.text()
			.then((val) => JSON.parse(val) as typeof data);
	}

	async function save(name: undefined | string, val: string | FileList | undefined) {
		if (!val || !name) return;
		const value = await parseInput(val);
		if (!value) return;
		const customFiles = cache.get('custom') ?? {};
		customFiles[`${name}`] = value;
		cache.set('custom', { ...customFiles });
		selected = `custom/${name}.covjson`;
	}
</script>

<Card.Root>
	<Card.Header>
		<Card.Title>Load CoverageJSON or choose a sample</Card.Title>
		<Card.Description>Does not support top-level NdArray/TiledNdArray</Card.Description>
	</Card.Header>
	<Card.Content>
		<Accordion.Root value={['editor']} type="multiple">
			<Accordion.Item value="loader">
				<Accordion.Trigger>Load File</Accordion.Trigger>
				<Accordion.Content>
					<Tabs.Root
						value="url"
						orientation="vertical"
						class="flex w-full flex-row items-start gap-3"
					>
						<Tabs.List>
							<Tabs.Trigger value="url"><LinkIcon /></Tabs.Trigger>
							<Tabs.Trigger value="file"><FileBracesIcon /></Tabs.Trigger>
						</Tabs.List>
						{#each ['file', 'url'] as value (value)}
							{let name = $state<string>()}
							{let files = $state<FileList>()}
							{let url = $state<string>()}
							<Tabs.Content
								{value}
								class="mt-0 grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-start gap-3 data-[state=inactive]:hidden"
							>
								<div class="flex min-w-0 flex-col gap-2">
									{#if value === 'file'}
										<Input
											type="file"
											required
											bind:files
											accept=".covjson,application/vnd+covjson,application/prs+coverage.json"
										/>
									{:else}
										<Textarea
											inputmode="url"
											spellcheck={false}
											autocapitalize="off"
											rows={1}
											bind:value={url}
											required
											placeholder="https://"
										/>
									{/if}
									<Input type="text" bind:value={name} placeholder="Name" />
								</div>
								<ButtonGroup.Root orientation="vertical">
									{let val = $derived(value === 'file' ? files : url)}
									<Button
										disabled={!name}
										variant="outline"
										size="icon"
										onclick={() => {
											save(name, val);
										}}
									>
										<SaveIcon />
									</Button>
									<Button
										variant="outline"
										onclick={() => {
											parseInput(val).then((val) => {
												if (!val) return;
												data = val;
											});
										}}
										size="icon"
									>
										<ChartSplineIcon />
									</Button>
								</ButtonGroup.Root>
							</Tabs.Content>
						{/each}
					</Tabs.Root>
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="file-tree">
				<Accordion.Trigger>Samples</Accordion.Trigger>
				<Accordion.Content>
					<div class="flex w-full flex-col px-2 text-sm">
						{#each files as node (node.path)}
							<FileTreeNode {node} {selected} onSelect={(path) => (selected = path)} />
						{/each}
					</div>
				</Accordion.Content>
			</Accordion.Item>
			<Accordion.Item value="editor">
				<Accordion.Trigger>Editor</Accordion.Trigger>
				<Accordion.Content>
					<JsonEditor bind:value={data} />
				</Accordion.Content>
			</Accordion.Item>
		</Accordion.Root>
	</Card.Content>
</Card.Root>
