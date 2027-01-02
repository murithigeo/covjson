import { defineConfig } from 'tsdown';
import tailwind from '@tailwindcss/postcss';
import url from 'postcss-url';

export default defineConfig({
	suppressWarnings: (message) => {
		const warning = [
			'https://svelte.dev/e/custom_element_props_identifier',
			'https://svelte.dev/e/state_referenced_locally',
			'https://svelte.dev/e/const_tag_deprecated' //For node_modules
		].find((warning) => message.endsWith(warning));

		if (!warning) return false;
		console.error(`Suppressed error: ${warning}`);
		return true;
	},
	css: {
		transformer: 'postcss',
		postcss: {
			plugins: [tailwind(), url({ url: 'inline', fallback: () => 'copy' })]
		},
		minify: true
	},
	loader: {
		'.svg': 'text'
	}
});
