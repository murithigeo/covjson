import { sveltekit } from '@sveltejs/kit/vite';
import svebcomponents from '@svebcomponents/ssr/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [svebcomponents(), sveltekit()]
});
