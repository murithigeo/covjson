<script lang="ts">
	import { Button } from '#lib/components/ui/button/index.ts';
	import * as Collapsible from '#lib/components/ui/collapsible/index.ts';
	import { ChevronRightIcon, FileIcon, FolderIcon } from '@lucide/svelte';
	import data from '../data';
	type FileTreeItem =
		| {
				name: string;
				url: string;
		  }
		| { name: string; items: FileTreeItem[] };
	let { files, url = $bindable() }: { files: FileTreeItem[]; url: string } = $props();

	const fileTree: FileTreeItem[] = [
		{
			name: 'Playground Samples',
			items: Object.entries(data).map(([name, url]) => ({ name: name.toLowerCase(), url }))
		}
	];
	// Add buttons to save new files
</script>

{#snippet treeItem(fileItem: FileTreeItem)}
	{#if 'items' in fileItem}
		<Collapsible.Root open>
			<Collapsible.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						variant="ghost"
						size="sm"
						class="group w-full justify-start transition-none hover:bg-accent hover:text-accent-foreground"
					>
						<ChevronRightIcon class="transition-transform group-data-[state=open]:rotate-90" />
						<FolderIcon />
						{fileItem.name}
					</Button>
				{/snippet}
			</Collapsible.Trigger>
			<Collapsible.Content class="mt-1 ml-5 style-lyra:ml-4">
				<div class="flex flex-col gap-1">
					{#each fileItem.items as child (child.name)}
						{@render treeItem(child)}
					{/each}
				</div>
			</Collapsible.Content>
		</Collapsible.Root>
	{:else}
		<Button
			variant="link"
			size="sm"
			class="w-full justify-start gap-2 text-foreground"
			onclick={() => (url = fileItem.url)}
		>
			<FileIcon />
			<span>{fileItem.name}</span>
		</Button>
	{/if}
{/snippet}
