import type {
	Parameter as PR,
	Category as Cat,
	UnitSymbol as USymbol,
	ObservedProperty as Obs,
	I18N as I18n,
	Unit as U,
	CategoryEncoding as CatEncoding
} from 'coveragejson';
import { isNull, isUndefined } from './domain/utils.ts';
import type { EdrParameterProperties } from './types.ts';
import Template from './template.ts';

abstract class Metadata<
	T,
	O extends Record<string, unknown> = Record<string, unknown>
> extends Template<T, O> {
	constructor(properties: O) {
		super(properties);
	}
	abstract label?: I18N;
	abstract description?: I18N;
	abstract id?: string;
}

export class I18N extends Map<string, string> {
	language: string;
	constructor(value?: I18n | undefined | string | [string, string][] | I18N) {
		if (!isUndefined(value)) {
			if (typeof value === 'string') value = [['und', value]];

			if (!Array.isArray(value)) {
				if (value instanceof I18N) value = [...value.entries()];
				else value = Object.entries(value);
			}
		}
		super(value);
		this.language = typeof window === 'undefined' ? 'en' : navigator.language;
	}
	/**
	 *
	 * @param key @default {@link navigator.language} The tag for which to retrieve the language string
	 * Returns an object where the 'lang' property is the property matched and the value is the string in that tag
	 */
	query(key: string = this.language): Record<'lang' | 'value', string> | undefined {
		if (this.size === 0) return undefined;
		if (!this.has(key)) key = this.getPrimaryTag(key);
		if (!this.has(key)) [key] = this.keys();
		return { lang: key, value: this.get(key)! };
	}

	/**
	 * Return the primary tag of locale tag
	 */
	getPrimaryTag(tag: string) {
		return tag.split('-')[0];
	}
	/**
	 * Get language of tag
	 */
	getTagName(tag: string): string {
		if (tag === 'und') return 'Undetermined';
		const name = new Intl.DisplayNames(this.language, { type: 'language' }).of(tag);
		if (!name || name === 'root') return this.getTagName('und');
		return name;
	}
	toJSON() {
		return Object.fromEntries(this.entries());
	}
}

export class Parameter extends Metadata<PR, EdrParameterProperties> {
	type: 'Parameter';
	label: I18N;
	description: I18N;
	observedProperty: ObservedProperty;
	id: string | undefined;
	key: string;
	unit: Unit | undefined;
	categoryEncoding?: CategoryEncoding;

	constructor(pr: PR | ReturnType<Parameter['toJSON']>, key?: string) {
		const {
			type,
			label,
			description,
			id,
			unit,
			observedProperty,
			categoryEncoding,
			...properties
		} = pr;
		super(properties);
		this.type = type;
		this.label = new I18N(label);
		this.description = new I18N(description);
		this.id = id;
		this.key = ('key' in properties ? properties.key : key) ?? this.id ?? '';
		if (unit) this.unit = new Unit(unit);
		if (categoryEncoding) this.categoryEncoding = new CategoryEncoding(categoryEncoding);
		this.observedProperty = new ObservedProperty(observedProperty, this.categoryEncoding);
	}

	toJSON(ssr = true): PR & EdrParameterProperties & { key: string | undefined } {
		const doc: PR & EdrParameterProperties & { key: string | undefined } = {
			type: this.type,
			observedProperty: this.observedProperty?.toJSON(),
			unit: this.observedProperty.categories ? undefined : this.unit?.toJSON(),
			label: this.label.size ? this.label.toJSON() : undefined,
			description: this.description.size ? this.description.toJSON() : undefined,
			categoryEncoding: this.categoryEncoding?.toJSON(),
			key: this.key
		};
		if (!ssr) delete doc.key;
		return doc;
	}
	/**
	 *
	 * @param val {string|number} so as not to keep doing val as number
	 * @returns
	 */
	getCategory(val: number | string): Category | undefined {
		if (typeof val !== 'number' || !this.categoryEncoding) return undefined;
		const id = this.categoryEncoding.entries().find(([, values]) => values.includes(val))?.[0];
		if (!id) return undefined;
		return this.observedProperty.categories?.find((cat) => cat.id === id);
	}
	/**
	 * @description If the parameter is categorical, count the number of values in each category
	 */
	bin(values: Array<number | null>): Record<string, number> | undefined {
		if (!this.categoryEncoding) return;
		if (this._properties['data-type'] === 'string') return;
		const nonNulls = values.filter((d) => !isNull(d));
		const counts: Record<string | 'NULL', number> = { NULL: values.length - nonNulls.length };
		for (const [id, vals] of this.categoryEncoding) {
			counts[id] = vals.filter((v) => vals.includes(v)).length;
		}
		return counts;
	}
}

export class CategoryEncoding extends Map<string, number[]> {
	constructor(encodings: CatEncoding) {
		super(Object.entries(encodings).map(([key, val]) => [key, Array.isArray(val) ? val : [val]]));
	}
	toJSON() {
		return Object.fromEntries(this.entries());
	}
}

export class ObservedProperty extends Metadata<Obs> {
	categories: Category[] | undefined;
	id: string | undefined;
	label: I18N;
	description: I18N;

	constructor(obs: Obs, catEncoding?: Map<string, number[]>) {
		const { id, label, description, categories, ...properties } = obs;
		super(properties);
		this.id = id;
		this.label = new I18N(label);
		this.description = new I18N(description);
		if (categories)
			this.categories = categories.map((e) => new Category(e, catEncoding?.get(e.id)));
	}

	toJSON(): Obs {
		return {
			...this._properties,
			id: this.id,
			label: this.label.toJSON(),
			description: this.description.size ? this.description.toJSON() : undefined,
			categories: this.categories?.length
				? (this.categories.map((cat) => cat.toJSON()) as [Cat, ...Cat[]])
				: undefined
		};
	}
}

export class Unit extends Metadata<U> {
	label: I18N;
	description = undefined;
	id?: string;
	symbol?: Symbol;
	constructor(unit: U) {
		const { id, ...props } = unit;
		super(props);
		if ('label' in unit) {
			this.label = new I18N(unit.label);
			delete this._properties.label;
		} else this.label = new I18N(undefined);
		this.id = id;
		if ('symbol' in unit && unit.symbol) {
			this.symbol = new Symbol(unit.symbol);
			delete this._properties.symbol;
		}
	}
	toJSON(): CoverageJSON.Unit {
		return {
			...this._properties,
			id: this.id,
			label: Object.fromEntries(this.label),
			symbol: this.symbol?.toJSON()
		};
	}

	format(value: number | string | null): string {
		if (isNull(value)) return 'NULL';
		if (!this.symbol?.value) return value.toString();
		return value + this.symbol.value;
	}
}

export class Symbol extends Metadata<USymbol> {
	label = undefined;
	description = undefined;
	id = undefined;
	value: string;
	type = '';
	constructor(sym: USymbol) {
		if (typeof sym === 'string') sym = { type: '', value: sym };
		const { type, value, ...props } = sym;
		super(props);
		this.value = value;
		this.type = type;
	}

	toJSON(): USymbol {
		if (this.type || Object.keys(this._properties).length) {
			return { ...this._properties, type: this.type, value: this.value };
		}
		return this.value;
	}
}

export class ParameterGroup extends Metadata<CoverageJSON.ParameterGroup> {
	type: CoverageJSON.ParameterGroup['type'];
	id?: string | undefined;
	observedProperty: ObservedProperty | undefined;
	label: I18N;
	description: I18N;
	members: Set<string>;

	constructor(obj: CoverageJSON.ParameterGroup) {
		const { id, description, label, members, type, ...props } = obj;
		super(props);
		this.type = type;
		this.id = id;
		this.description = new I18N(description);
		this.label = new I18N(label);

		this.members = new Set(members.map((id) => id.toUpperCase()));

		if ('observedProperty' in props && props.observedProperty) {
			this.observedProperty = new ObservedProperty(props.observedProperty);
			delete this._properties.observedProperty;
		}
	}

	toJSON(): CoverageJSON.ParameterGroup {
		return {
			...this._properties,
			type: this.type,
			members: [...this.members] as [string, ...string[]],
			observedProperty: this.observedProperty?.toJSON(),
			label: this.label.toJSON()
		};
	}
}

export class Category extends Metadata<Cat> {
	id: string;
	label: I18N;
	description: I18N;
	values: number[];
	constructor(obj: Cat, values: number[] = []) {
		const { label, id, description, ...props } = obj;
		super(props);
		this.label = new I18N(label);
		this.description = new I18N(description);
		this.id = id;
		this.values = values;
	}
	toJSON(): Cat {
		return {
			...this._properties,
			id: this.id,
			label: this.label.toJSON(),
			description: this.description.size ? this.description.toJSON() : undefined
		};
	}
}
