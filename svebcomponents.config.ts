import { defineConfig, type DefineConfigOptions } from '@svebcomponents/build';
const conf: DefineConfigOptions = {
	outDir: 'dist/plugin-ui/client',
	ssrOutDir: 'dist/plugin-ui/ssr'
};
export default [
	...defineConfig({
		entry: './src/lib/plugin-ui/coverage/Coverage.svelte',
		ssrEntryFileName: 'Coverage',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/parameter/Parameter.svelte',
		ssrEntryFileName: 'Parameter',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/ParameterGroup.svelte',
		ssrEntryFileName: 'ParameterGroup',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/Range.svelte',
		ssrEntryFileName: 'Range'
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
