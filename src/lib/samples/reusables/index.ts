import type { Sample } from '../index';
import hook from './hooks?raw';
import layout from './+layout.svelte?raw';

export function useHook(module: string, file?: string): Sample {
	return { lang: 'ts', code: hook.replace('<>', module), file };
}

export function useLayout(module: string, file?: string): Sample {
	return {
		lang: 'svelte',
		code: layout.replace('<>', module),
		file
	};
}
