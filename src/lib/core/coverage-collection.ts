import type { Domain, CoverageCollection as CovColl, Coverage as CRG } from 'coveragejson';
import { Parameter, ParameterGroup } from './parameters.ts';
import { Coverage } from './coverage.ts';
import { Referencing } from './referencing.ts';
import { Base } from './base.ts';
import type { BBox, FeatureCollection } from 'geojson';
import type { InferDomainClass } from './domain/types.ts';
import type {
	CoverageOptions,
	CoverageProperties,
	GetDataOptions,
	QueryOptions,
	Reference
} from './types.ts';

export class CoverageCollection<D extends Domain = Domain> extends Base<CovColl<D>> {
	type: 'CoverageCollection';
	coverages: Coverage<D>[];
	domainType?: D['domainType'];
	referencing?: Referencing;
	parameters: Map<string, Parameter>;
	parameterGroups: ParameterGroup[];
	options: CoverageOptions;
	constructor(
		doc: CoverageCollectionArg<D> | ReturnType<CoverageCollection<D>['toJSON']>,
		options?: CoverageOptions
	) {
		const {
			type,
			domainType,
			coverages,
			referencing,
			parameterGroups = [],
			parameters = {},
			...properties
		} = doc;
		super(properties);
		this.options = ('options' in properties ? properties.options : options) ?? {};
		this.type = type;
		this.domainType = domainType;
		this.parameterGroups = parameterGroups.map((e) => new ParameterGroup(e));
		if (referencing) this.referencing = new Referencing(referencing);
		this.parameters = new Map();
		for (const id in parameters) {
			this.parameters.set(id.toUpperCase(), new Parameter(parameters[id], id.toUpperCase()));
		}

		this.coverages = [];

		for (let coverage of coverages) {
			if (!(coverage instanceof Coverage)) coverage = new Coverage(coverage, options);
			this.coverages.push(coverage);
			this.parameters = new Map([...this.parameters, ...coverage.parameters]);
		}
	}

	static async load<D extends Domain>(
		doc: CovColl<D | string>,
		options?: CoverageOptions
	): Promise<CoverageCollection<D>> {
		return new CoverageCollection<D>(
			{
				...doc,
				domainType: doc.domainType,
				coverages: await Promise.all(doc.coverages.map((cov) => Coverage.load(cov, options)))
			},
			options
		);
	}

	async _reproject(referencing: Referencing): Promise<this> {
		this.referencing = referencing;
		for (let i = 0; i < this.coverages.length; i++) {
			this.coverages[i] = await this.coverages[i].reproject(referencing);
			delete this.coverages[i].domain.referencing;
		}
		return this;
	}
	toJSON(normalize = true): Omit<CovColl<D>, 'coverages'> & {
		options: CoverageOptions;
		coverages: ReturnType<Coverage<D>['toJSON']>[];
	} {
		return {
			...this._properties,
			type: this.type,
			//@ts-expect-error upstream conflict
			domainType: this.domainType,
			coverages: this.coverages.map((cov) => cov.toJSON(normalize)),
			parameters: this.parameters
				.entries()
				.reduce((l, [id, param]) => ({ ...l, [id]: param.toJSON() }), {}),
			parameterGroups: this.parameterGroups.map((e) => e.toJSON()),
			referencing: this.referencing?.toJSON(),
			options: this.options
		};
	}
	get featurecollection(): FeatureCollection<
		InferDomainClass<D>['geometry'],
		CoverageProperties<D['domainType']>
	> {
		return {
			type: 'FeatureCollection',
			features: this.coverages.map((cov) => cov.feature)
		};
	}

	get z(): number[] {
		return new Set(this.coverages.flatMap(({ domain }) => domain.z))
			.keys()
			.toArray()
			.sort((a, b) => a - b);
	}
	get t() {
		return new Set(this.coverages.flatMap((cov) => cov.t))
			.keys()
			.toArray()
			.sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
	}

	/**
	 * Simple function to retrieve a list of data values.
	 * For eagerLoading data, see @see {query}
	 */
	async getData(ref: Reference, options?: GetDataOptions) {
		const data = await Promise.all(this.coverages.map((cov) => cov.getData(ref, options)));

		return data;
	}
	/**
	 * @param axisNames Axis names to preload data for
	 */
	query(ref: Reference, options: QueryOptions) {
		return this.coverages.map((cov) => cov.query(ref, options));
	}

	addCoverage(coverage: Coverage<D>) {
		this.parameters = new Map([...this.parameters, ...coverage.parameters]);
		this.coverages.push(coverage);
	}
	async subset(constraints: BBox): Promise<this> {
		for (let i = 0; i < this.coverages.length; i++) {
			const subset = await this.coverages[i].subset(constraints);
			if (subset) this.coverages[i] = subset;
			else this.coverages.splice(i);
		}
		return this;
	}
	/**
	 * @deprecated use {@link subset} instead
	 */
	_applySubset() {
		return this;
	}
	/**
	 * @deprecated use {@link subset} instead
	 */
	_parseConstraints() {
		return new Map();
	}
	/**
	 * @deprecated use {@link subset} instead
	 */
	_constraintsFromBbox() {
		return {};
	}
}

export type CoverageCollectionArg<D extends Domain> = Omit<CovColl<D>, 'coverages'> & {
	coverages: Array<Coverage<D> | CRG<D>>;
};
