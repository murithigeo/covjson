import type {
	Domain,
	MultiPoint,
	MultiPointSeries,
	Point,
	PointSeries,
	Polygon,
	PolygonSeries,
	VerticalProfile,
	Trajectory,
	Section
} from 'coveragejson';
import { Base } from '../base.ts';
import { Referencing } from '../referencing.ts';
import { axisOptionsToList, bboxToPolygon, indexOfNearest } from '../utils.ts';
import type { AxisResult, FormattedAxisResult, Indices, Reference } from '../types';
import type { BBox } from 'geojson';

export abstract class BaseDomain<D extends Domain = Domain> extends Base<D> {
	type: D['type'];
	domainType: D['domainType'];
	axes: D['axes'];
	referencing: Referencing | undefined;
	constructor(domain: D) {
		const { type, domainType, axes, referencing, ...props } = domain;
		super(props);
		this.type = type;
		this.domainType = domainType;
		this.axes = axes;
		this.referencing = new Referencing(referencing);
	}

	args(): D {
		return {
			...this._properties,
			type: this.type,
			domainType: this.domainType,
			axes: { ...this.axes },
			referencing: this.referencing?.toJSON()
		};
	}
	/**
	 * An unsorted list of t values in the domain's axes
	 */
	abstract get t(): string[];
	/**
	 * An unsorted list of z values in the domain's axes.
	 * For some domains, it is cheaper to find the value's index here instead of looping through tuples
	 */
	abstract get z(): number[];
	/**
	 * Number of axis values in the domain
	 */
	abstract get axesSize(): Map<keyof D['axes'], number>;
	/**
	 * Note that this is a clone of the class's core deets
	 */
	toJSON(): D {
		return { ...this._properties, ...this._normalize() };
	}

	_normalize(): D {
		return {
			type: 'Domain',
			domainType: this.domainType,
			axes: { ...this._axesNormalize() },
			referencing: this.referencing?.toJSON()
		} as D;
	}
	abstract _axesNormalize(): D['axes'];

	/**
	 * Get the geojson representation of the domain's "horizontal" values
	 */
	abstract get geometry(): D extends Point | PointSeries | VerticalProfile
		? GeoJSON.Point
		: D extends Polygon | PolygonSeries
			? GeoJSON.Polygon
			: D extends MultiPoint | MultiPointSeries | Section | Trajectory
				? GeoJSON.MultiPoint
				: GeoJSON.MultiPolygon;

	tIndex(t: string): number {
		return indexOfNearest(
			this.t.map((t) => new Date(t).getTime()),
			new Date(t).getTime()
		);
	}
	zIndex(z: number): number {
		return indexOfNearest(this.z, z);
	}
	abstract queryIndices(ref: Reference): Map<keyof D['axes'], number>;
	subset(constraints: BBox | Record<string, Indices>): this | undefined {
		if (Array.isArray(constraints)) {
			constraints = this._constraintsFromBbox(bboxToPolygon(constraints));
		}
		return this._applySubset(this._parseConstraints(constraints));
	}
	_parseConstraints(constraints: Record<string, Indices>): Map<string, Set<number>> {
		const _constraints = new Map<string, Set<number>>();
		for (const [axisName, size] of this.axesSize) {
			if (!size) continue; // Ignore 0D axes
			let constraint = constraints[axisName as string] ?? true; // Load all axes values if not explicitly set
			constraint = axisOptionsToList(size, constraint);
			if (!constraint.length) constraint = [0]; // Dont loose all info especially for 1D axes
			_constraints.set(axisName as string, new Set(constraint.sort()));
		}

		return _constraints;
	}
	abstract _applySubset(constraints: Map<string, Set<number>>): this | undefined;

	resolveAxisIdx(axis: string, index: number, format: boolean) {
		const value = this.resolveAxisIndex(axis as keyof D['axes'], index);
		if (!format) return value;
		return this.format(axis as string, value);
	}
	abstract resolveAxisIndex(axis: keyof D['axes'], i: number): AxisResult;
	format(an: string, val: AxisResult): FormattedAxisResult {
		if (Array.isArray(val)) return val;
		if (typeof val !== 'object') {
			if (typeof val === 'number') {
				val = this.referencing?.csAxes.get(an)?.unit.format(val) ?? val?.toString();
			}
			return val;
		}

		const row = Object.entries(val).map(([k, v]) => {
			if (typeof v === 'number') {
				v = this.referencing?.csAxes.get(k)?.unit.format(v) ?? v.toString();
			}
			return [k, v] as const;
		});
		return Object.fromEntries(row);
	}
}
