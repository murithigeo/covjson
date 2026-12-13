import type { getLdContext } from './utils';

export default abstract class Template<
	O,
	R extends Record<string, unknown> = Record<string, unknown>
> {
	__ = true;
	/**
	 * CoverageJSON documents typically include consumer specific properties so dont discard
	 */
	_properties: R;

	'@context': ReturnType<typeof getLdContext>;
	constructor(properties: R) {
		this._properties = properties;
	}
	/**
	 *
	 * @param ssr Whether to include properties to enable hydration accross the Client/SSR boundary
	 * @default true
	 */
	abstract toJSON(ssr?: boolean): O;
	/**
	 * Serializes to a plain string
	 */
	toString(ssr = true) {
		return JSON.stringify(this.toJSON(ssr));
	}
}
