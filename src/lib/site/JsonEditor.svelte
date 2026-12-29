<script lang="ts">
	import * as monaco from 'monaco-editor';
	import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
	import JsonWorker from 'monaco-editor/language/json/json.worker?worker';
	import { onMount } from 'svelte';
	import schema from './schemas/1.0.json' with { type: 'json' };
	import { customValidator } from './custom-validator';
	import { themeWatch } from '#lib/plugin-ui/css/utils.ts';
	import type { CoverageJSON, NdArray } from 'coveragejson';

	let { value = $bindable() }: { value?: Exclude<CoverageJSON, NdArray> } = $props();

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
			value: getValue(value),
			language: 'json',
			wordWrap: 'on',
			automaticLayout: true,
			minimap: {
				enabled: false
			}
		});
		instance.onDidChangeModelContent(() => {
			customValidator(instance);
			setValue(instance.getValue());
		});
		customValidator(instance);
		editor = instance;

		return () => instance.dispose();
	});

	function setValue(val: string) {
		const doc = JSON.parse(val) as CoverageJSON;
		if (doc.type === 'NdArray' || doc.type === 'TiledNdArray') return;
		value = doc;
	}
	const getValue = (val: typeof value) => (val ? JSON.stringify(val, null, 2) : '');

	// apply value changes made outside the editor
	$effect(() => {
		const val = getValue(value);
		if (editor && val !== editor.getValue()) editor.setValue(val);
	});
	themeWatch((theme) => monaco.editor.setTheme(theme === 'dark' ? 'vs-dark' : 'vs'));
</script>

<div bind:this={container} class="h-screen"></div>
