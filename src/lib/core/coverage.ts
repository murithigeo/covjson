import type { Coverage as CRG, Domain, NdArray, Position, Ranges } from 'coveragejson';
import { Base } from './base.ts';
import { Parameter, ParameterGroup } from './parameters.ts';
import { BaseDomain, getDomain, isUndefined } from './domain/index.ts';
import { load } from './load.ts';
import type { InferDomainClass } from './domain/types.ts';
import { Referencing } from './referencing.ts';
import { Range } from './ranges.ts';
import { nanoid } from 'nanoid';
import { cartesianProduct, getFlatKey } from './utils.ts';
import type { Feature, Polygon } from 'geojson';
import type {
	CoverageOptions,
	CoverageProperties,
	DataRow,
	GetDataOptions,
	GraduatedIndices,
	Indices,
	QueryOptions,
	Reference
} from './types.ts';

export class Coverage<D extends Domain = Domain> extends Base<CRG<D>> {
	type: 'Coverage';
	id?: string | undefined;
	domain: InferDomainClass<D>;
	domainType: (typeof this.domain)['domainType'];
	parameters: Map<string, Parameter>;
	parameterGroups: ParameterGroup[];
	ranges: Map<string, Range>;
	uuid: string;
	indices: Map<string, number>;
	options: CoverageOptions;
	/**
	 * Remote NdArrays.
	 * Resolve during data fetch to avoid cb hell
	 */
	_ranges: Map<string, string>;
	/**
	 * Range IDs and their flat keys
	 */
	rangeIds: Map<string, string>;

	constructor(
		coverage: CRG<D | InferDomainClass<D>> | ReturnType<Coverage['toJSON']>,
		options: CoverageOptions = {}
	) {
		const {
			type,
			domain,
			domainType,
			ranges,
			parameterGroups = [],
			parameters = {},
			id,
			...properties
		} = coverage;
		super(properties);

		this.type = type;
		this.id = id;
		this.domain = domain instanceof BaseDomain ? domain : getDomain(domain);
		this.domainType = this.domain.domainType || domainType;

		this.ranges = new Map();
		this._ranges = new Map();
		this.rangeIds = new Map();
		if ('rangeIds' in properties)
			Object.entries(properties.rangeIds).forEach(([k, v]) => this.rangeIds.set(k, v));
		for (let id in ranges) {
			const value = ranges[id];
			id = id.toUpperCase();
			if (typeof value === 'string') this._ranges.set(id, value);
			else this.ranges.set(id, new Range(value, options.ranges));
			if (this.rangeIds.has(id)) continue;
			this.rangeIds.set(id, getFlatKey(id));
		}
		this.parameters = new Map();
		for (const id in parameters)
			this.parameters.set(id.toUpperCase(), new Parameter(parameters[id], id.toUpperCase()));

		this.parameterGroups = parameterGroups.map((e) => new ParameterGroup(e));
		this.uuid = 'uuid' in properties ? properties.uuid : nanoid();
		this.indices = new Map(this.axesSize.keys().map((k) => [k, 0]));
		if ('indices' in properties) {
			this.indices = new Map([...this.indices, ...Object.entries(properties.indices)]);
		}
		this.options = 'options' in properties ? properties.options : options;
	}

	get t() {
		return this.domain.t;
	}
	get z(): number[] {
		return this.domain.z;
	}

	static async resolve<T extends Domain>(coverage: CRG<T | string>): Promise<CRG<T>> {
		if (typeof coverage.domain === 'string') coverage.domain = await load<T>(coverage.domain);
		coverage.domain.domainType = coverage.domain.domainType || coverage?.domainType;

		const ranges: Record<string, NdArray> = {};
		for (const id in coverage.ranges) {
			let range = coverage.ranges[id];
			if (typeof range === 'string') range = await load<NdArray>(range);
			ranges[id] = range;
		}
		let domain: T;
		if (typeof coverage.domain === 'string') domain = await load<T>(coverage.domain);
		else domain = coverage.domain;

		return {
			...coverage,
			//@ts-expect-error error in types upstream
			domainType: domain.domainType,
			domain,
			ranges
		};
	}
	static async load<T extends Domain = Domain>(
		coverage: CRG<T | string> | string,
		options?: CoverageOptions
	): Promise<Coverage<T>> {
		if (typeof coverage === 'string') coverage = await load<CRG<T>>(coverage);

		return Coverage.resolve<T>(coverage).then((cov) => new Coverage(cov, options));
	}

	get feature(): Feature<InferDomainClass<D>['geometry'], CoverageProperties<D['domainType']>> {
		return {
			type: 'Feature',
			geometry: this.domain.geometry,
			properties: {
				...this._properties,
				id: this.id,
				uuid: this.uuid,
				domainType: this.domainType, // Allow filtering for maplibregl
				ranges: Object.keys(this.rangeIds)
			}
		};
	}

	/**
	 * Return a dictionary of axes which intersect with POI, elevation or time
	 */
	queryIndices(ref: Reference) {
		const indices = new Map<string, number>(this.domain.queryIndices(ref));
		for (const [axisName, index] of indices) {
			const size = this.axesSize.get(axisName);
			if (!size) indices.delete(axisName);
			if (index < 0) indices.set(axisName, 0);
		}
		return indices;
	}
	/**
	 * Calculates the indices given a reference dimension and overwrites @see {indices}.
	 * Is used in the maplibre and leaflet extensions
	 */
	calculateIndices(ref: Position | string | number): this {
		this.indices = this.queryIndices(ref);
		return this;
	}

	toJSON(ssr = true) {
		const ranges: Ranges = Object.fromEntries(this._ranges.entries());
		this.ranges.forEach((range, key) => (ranges[key] = range.toJSON(ssr) as NdArray));
		const cov: CRG<D> = {
			...this._properties,
			type: 'Coverage',
			domain: this.domain.toJSON() as D,
			ranges,
			parameters: Object.fromEntries(this.parameters.entries().map(([k, p]) => [k, p.toJSON(ssr)])),
			parameterGroups: this.parameterGroups.map((g) => g.toJSON()),
			id: this.id
		};
		if (!ssr) return cov;
		return {
			...cov,
			indices: Object.fromEntries(this.indices.entries()),
			uuid: this.uuid,
			options: this.options,
			rangeIds: Object.fromEntries(this.rangeIds.entries())
		};
	}
	_reproject(referencing: Referencing): this {
		this.domain._reproject(referencing);
		return this;
	}
	/**
	 * Returns the domain's referencing property
	 */
	get referencing(): Referencing | undefined {
		return this.domain.referencing;
	}

	set referencing(referencing: Referencing | undefined) {
		this.domain.referencing = referencing;
	}
	async getData(ref: Reference | Map<string, number>, options?: GetDataOptions): Promise<DataRow> {
		options = options || {};
		if (isUndefined(ref)) ref = this.indices;
		if (!(ref instanceof Map)) ref = this.queryIndices(ref);
		options.ranges = options.ranges || Object.keys(this.rangeIds);

		const values = options.ranges
			.map((id) => id.toUpperCase())
			.filter((id) => this.ranges.has(id) || this._ranges.has(id))
			.map(async (id) => {
				let range = this.ranges.get(id);
				if (!range) {
					range = await load<NdArray>(this._ranges.get(id)!).then(
						(obj) => new Range(obj, this.options.ranges)
					);
					this.ranges.set(id, range!);
					this._ranges.delete(id);
				}
				return [
					this.rangeIds.get(id)!,
					await (range as Range)
						.get(ref, {
							signal: options.signal,
							cb: (range) => options?.cb?.(id, range)
						})
						.then((val) => {
							this.ranges.set(id, range);
							return val;
						})
				] as const;
			});

		const row: DataRow = Object.fromEntries(await Promise.all(values));

		return { ...row, ...Object.fromEntries(ref) };
	}

	/**
	 * Sorted in row-major order
	 */
	get axesSize(): Map<string, number> {
		const sorted = this.domain.axesSize
			.entries()
			.toArray()
			.filter(([, size]) => size > 0)
			.sort(([, a], [, b]) => a - b);
		return new Map(sorted);
	}

	/**
	 * Load multiple values at once
	 */
	query(ref: Reference | Map<string, number>, options: QueryOptions): Promise<DataRow[]> {
		if (!(ref instanceof Map)) ref = this.queryIndices(ref);

		let constraints: Map<string, Set<number>>;
		if (options.axisNames instanceof Map) constraints = options.axisNames;
		else constraints = this._parseConstraints(options.axisNames || {});

		const axisNames = constraints.keys().toArray();
		const axisIndices = constraints
			.values()
			.map((idx) => [...idx])
			.toArray();
		const prod = cartesianProduct<number>(...axisIndices)
			.map((combo) => new Map(combo.map((idx, i) => [axisNames[i], idx])))
			.map((indices) => new Map([...ref, ...indices]));
		const rows = prod.map((indices) => this.getData(indices, options));
		return Promise.all(rows);
	}
	_parseConstraints(constraints: Record<string, Indices>) {
		return this.domain._parseConstraints(constraints);
	}
	_constraintsFromBbox(v: {
		polygon: Polygon;
		z: GraduatedIndices | undefined;
	}): Record<string, Indices> {
		return this.domain._constraintsFromBbox(v);
	}
	async _applySubset(constraints: Map<string, Set<number>>): Promise<this | undefined> {
		const domain = this.domain.clone()._applySubset(constraints);
		if (!domain) return undefined;
		this.domain = domain as InferDomainClass<D>;

		// The indices we are keeping
		const entries = constraints
			.entries()
			.toArray()
			.sort(([, a], [, b]) => a.size - b.size);

		// Get all combos for the values we are keeping
		const combos = cartesianProduct(...entries.map(([, idx]) => [...idx]));
		const product = combos.map((idx) => new Map(idx.map((v, i) => [entries[i][0], v])));

		// Build a new index mapping
		const mapping = new Map<string, Map<number, number>>();
		for (const [axisName, indices] of constraints) {
			mapping.set(axisName, new Map([...indices].map((v, i) => [v, i])));
		}
		for (const [id, range] of this.ranges) {
			const ndarr = new Range(
				// @ts-expect-error doing the setting manually
				{
					type: 'NdArray',
					shape: entries.map(([, v]) => v.size),
					axisNames: entries.map(([an]) => an),
					dataType: range.dataType,

					values: []
				}
			);

			for (const indices of product) {
				const value = await range.get(indices, {});
				const idx = indices
					.entries()
					.map(([axisName, idx]) => mapping.get(axisName)!.get(idx)!)
					.toArray();
				ndarr._ndarr.set(...idx, value as number);
			}

			this.ranges.set(id, ndarr);
		}
		return this;
	}
}
