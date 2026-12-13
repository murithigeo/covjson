import type { CodeSample, Sample, Samples, TopLevelCodeSample } from '../index';
import hook from './hooks?raw';
import layout from './+layout.svelte?raw';
import vite from './vite?raw';

let html = await import('./vanilla.html?raw').then((src) =>
	src.default.replace('$version', PKG.version)
);

export const useHook = (module: string, file?: string): CodeSample => ({
	lang: 'ts',
	code: hook.replace('<>', module),
	file,
	get download() {
		return this.code;
	}
});

export const useLayout = (module: string, file?: string): CodeSample => ({
	lang: 'svelte',
	code: layout.replace('<>', module),
	file,
	get download() {
		return this.code;
	}
});

export const useViteConfig = (): CodeSample => ({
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

const divider = /^[ \t]*\/\/!\s*(.+?)\s*!\/\/[ \t]*$/gm;

export const parseTsFile = (
	src: typeof import('?raw') | string,
	opts: Required<Pick<CodeSample, 'title' | 'file'>> & {
		startSection?: string;
	}
): Record<string, Sample> | TopLevelCodeSample => {
	opts.startSection = opts.startSection ?? 'Loading';
	if (typeof src === 'object') src = src.default;
	src = src.replace(/\r\n?/g, '\n');
	const dividers = [...src.matchAll(divider)];

	const Loading: TopLevelCodeSample = {
		code: src.slice(0, dividers.at(0)?.index ?? src.length).trim(),
		lang: 'ts',
		get download() {
			return this.code;
		},
		...opts
	};
	if (!dividers.length) return Loading;

	const files: Record<string, CodeSample> = {
		[opts.startSection]: {
			code: src.slice(0, dividers.at(0)?.index ?? src.length).trim(),
			lang: 'ts',
			download: src,
			...(opts || {})
		}
	};
	let startLine = files.Loading.code.split('\n').length + 1;
	for (let i = 0; i < dividers.length; i++) {
		const match = dividers[i];
		const start = match.index + match[0].length;
		const end = dividers[i + 1]?.index ?? src.length;
		const code = src.slice(start, end).trim();
		files[match[1]] = {
			code,
			download: src,
			lang: 'ts',
			startLine,
			...opts
		};
		startLine += code.split('\n').length;
	}
	return files;
};

// export async function loadJson5(path: string): Promise<CodeSample> {
// 	const importpath = path + '?raw';
// 	return {
// 		file: path,
// 		code: await import(importpath).then((src) => src.default),
// 		lang: 'json5'
// 	};
// }
