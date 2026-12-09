import type { Sample } from '../index';
import hook from './hooks?raw';
import layout from './+layout.svelte?raw';
import vite from './vite?raw';

let html = await import('./vanilla.html?raw').then((src) =>
	src.default.replace('$version', PKG.version)
);

export const useHook = (module: string, file?: string): Sample => ({
	lang: 'ts',
	code: hook.replace('<>', module),
	file,
	get download() {
		return this.code;
	}
});

export const useLayout = (module: string, file?: string): Sample => ({
	lang: 'svelte',
	code: layout.replace('<>', module),
	file,
	get download() {
		return this.code;
	}
});

export const useViteConfig = (): Sample => ({
	lang: 'ts',
	code: vite,
	get download() {
		return this.code;
	}
});

export function getStartLine(idx: number, arr: string[]) {
	if (!idx) return 1;
	return (
		arr
			.filter((_, index) => index < idx)
			.join('\n')
			.split('\n').length + 1
	);
}

export const useVanilla = (content: typeof import('*?raw')) =>
	html.replace('$content', content.default);
