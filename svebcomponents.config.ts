import { defineConfig } from '@svebcomponents/build';
const uiComponentsConfig = [
	'coverage',
	'parameter',
	'parameter-group',
	'range',
	'i18n',
	'coverage-collection'
].flatMap((id) =>
	defineConfig({
		entry: `./src/lib/plugin-ui/${id}/${id}.svelte`,
		ssrEntryFileName: `${id}-server`,
		outDir: './dist/plugin-ui/client',
		ssrOutDir: './dist/plugin-ui/server'
	})
);
export default [
	...uiComponentsConfig,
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
