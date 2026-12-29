import { defineConfig, type DefineConfigOptions } from '@svebcomponents/build';
const conf: DefineConfigOptions = {
	outDir: 'dist/plugin-ui/client',
	ssrOutDir: 'dist/plugin-ui/ssr'
};
export default [
	...defineConfig({
		entry: './src/lib/plugin-ui/coverage/coverage.svelte',
		ssrEntryFileName: 'coverage',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/parameter/parameter.svelte',
		ssrEntryFileName: 'parameter',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/parameter-group.svelte',
		ssrEntryFileName: 'parameter-group',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/range.svelte',
		ssrEntryFileName: 'range',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/i18n.svelte',
		ssrEntryFileName: 'i18n',
		...conf
	}),
	...defineConfig({
		entry: './src/lib/plugin-ui/collection/coverage-collection.svelte',
		ssrEntryFileName: 'coverage-collection',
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
