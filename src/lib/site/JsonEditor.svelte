<script lang="ts">
	import * as monaco from 'monaco-editor';
	import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
	import JsonWorker from 'monaco-editor/language/json/json.worker?worker';
	import { onMount } from 'svelte';
	import schema from './schemas/1.0.json' with { type: 'json' };
	import { customValidator } from './custom-validator';

	let { value = $bindable('{}') }: { value?: string } = $props();

	let container: HTMLDivElement;
	let editor = $state.raw<monaco.editor.IStandaloneCodeEditor>();

	self.MonacoEnvironment = {
		getWorker: (_, label) => (label === 'json' ? new JsonWorker() : new EditorWorker())
	};

	monaco.json.jsonDefaults.setDiagnosticsOptions({
		validate: true,
		schemas: [{ uri: schema.$id, fileMatch: ['*'], schema }]
	});

	onMount(() => {
		const instance = monaco.editor.create(container, {
			value,
			language: 'json',
			wordWrap: 'on',
			automaticLayout: true,
			minimap: {
				enabled: false
			}
		});
		instance.onDidChangeModelContent(() => {
			value = instance.getValue();
			customValidator(instance);
		});
		customValidator(instance);
		editor = instance;

		return () => instance.dispose();
	});

	// apply value changes made outside the editor
	$effect(() => {
		if (editor && value !== editor.getValue()) editor.setValue(value);
	});
</script>

<div bind:this={container} class="h-screen"></div>
