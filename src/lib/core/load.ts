import { Exception } from './error.ts';
/**
 * Helper function to load CoverageJSON documents within this application
 * Expects resolved documents to be JSON
 */
export async function load<T>(url: string, abortSignal?: AbortSignal): Promise<T> {
	const res = await fetch(url, { signal: abortSignal });
	if (!res.ok) throw new Exception(res);
	const data = await res.json();
	return data;
}
