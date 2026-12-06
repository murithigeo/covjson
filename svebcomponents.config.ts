import { defineConfig, type DefineConfigOptions } from '@svebcomponents/build';
const conf: DefineConfigOptions = {
	outDir: 'dist/plugin-ui/client',
	ssrOutDir: 'dist/plugin-ui/ssr'
};
export default [
	...defineConfig({
		entry: './src/lib/plugin-ui/Coverage.svelte',
		ssrEntryFileName: 'Coverage',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/Parameter.svelte',
		ssrEntryFileName: 'Parameter',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/ParameterGroup.svelte',
		ssrEntryFileName: 'ParameterGroup',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/core/index.ts',
		outDir: 'dist/core',
		ssr: false
	}),
	...defineConfig({
		entry: './src/lib/plugin-maplibre/index.ts',
		outDir: 'dist/plugin-maplibre',
		neverBundle: ['maplibre-gl'],
		ssr: false
	})
];
