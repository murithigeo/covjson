import type { Point as PointGeometry, Polygon } from 'geojson';
import type {
	Point as PointD,
	PointSeries as PSeriesD,
	Position,
	VerticalProfile as VertProfDomain,
	WithBounds
} from 'coveragejson';
import type { Referencing } from '../referencing.ts';
import { BaseDomain } from './base-domain.ts';
import { denormalizeNumAxis, isUndefined, normalizeNumAxis, numAxisIsNormalized } from './utils.ts';
import type { GraduatedIndices, Indices } from '../types';
import intersects from '@turf/boolean-intersects';
abstract class Base<D extends PointD | PSeriesD | VertProfDomain> extends BaseDomain<D> {
	resolveAxisIndex(axis: 'x' | 'y' | 'z' | 't', i: number): string | undefined {
		let value: string | number | undefined = undefined;
		switch (axis) {
			case 'x':
			case 'y':
			case 't':
				value = this.axes[axis]?.values.at(i);
				break;
			case 'z':
				value = this.axes[axis] && denormalizeNumAxis(this.axes[axis]).values.at(i);
		}
		if (isUndefined(value) || typeof value === 'string') return value;
		return this.referencing?.csAxes.get(axis)?.unit.format(value) || value.toString();
	}
	_reproject(referencing: Referencing): this {
		[this.axes.x.values[0], this.axes.y.values[0]] = referencing.crs([
			this.axes.x.values[0],
			this.axes.y.values[0]
		]);
		if (this.axes.z) {
			if (numAxisIsNormalized(this.axes.z)) {
				this.axes.z.start = referencing.vrs(this.axes.z.start);
				this.axes.z.stop = referencing.vrs(this.axes.z.stop);
			} else this.axes.z.values = this.axes.z.values.map((v) => referencing.vrs(v));
		}
		if (this.axes.t) this.axes.t.values = this.axes.t.values.map(referencing.trs.bind(referencing));
		return this;
	}
	get z(): number[] {
		if (!this.axes.z) return [];
		return denormalizeNumAxis(this.axes.z).values;
	}
	get t() {
		if (!this.axes.t) return [];
		return this.axes.t.values.map((v) => v);
	}

	queryIndices(ref: Position | string | number): Map<keyof D['axes'], number> {
		const indices = new Map().set('x', 0).set('y', 0).set('z', 0).set('t', 0);
		const zRef = typeof ref === 'number' ? ref : Array.isArray(ref) ? ref[2] : undefined;
		if (!isUndefined(zRef)) indices.set('z', this.zIndex(zRef));
		if (typeof ref === 'string') indices.set('t', this.tIndex(ref));
		return indices;
	}
	get axesSize(): Map<keyof D['axes'], number> {
		return new Map().set('x', 1).set('y', 1).set('t', this.t.length).set('z', this.z.length);
	}

	_constraintsFromBbox({
		polygon,
		z
	}: {
		polygon: Polygon;
		z: GraduatedIndices | undefined;
	}): Record<string, Indices> {
		const results: Record<string, Indices> = {};
		let within = false;
		if (intersects(polygon, this.geometry)) within = true;

		//todo partially account for vert profile
		if (within && z && this.axes.z) {
			within &&= this.z[0] >= z.start;
			if (!isUndefined(z.stop)) within &&= this.z[0] <= z.stop;
		}
		results.x = results.y = results.z = within;

		return results;
	}

	_applySubset(indices: Map<string, Set<number>>): this | undefined {
		const { x, y, z, t } = Object.fromEntries(indices);
		if (!x.size || !y.size || !z.size) return undefined;

		if (this.axes.t) this.axes.t.values = this.axes.t.values.filter((_, i) => t.has(i));
		if (this.axes.z) {
			this.axes.z = denormalizeNumAxis(this.axes.z);
			this.axes.z.values = this.axes.z.values.filter((_, i) => z.has(i));
		}
		return this;
	}
}

export class Point extends Base<PointD> {
	_axesNormalize() {
		return this.axes;
	}

	get geometry(): PointGeometry {
		return {
			type: 'Point',
			coordinates: [this.axes.x.values[0], this.axes.y.values[0]]
		};
	}
}

export class PointSeries extends Base<PSeriesD> {
	_axesNormalize() {
		return this.axes;
	}
	get geometry(): PointGeometry {
		return {
			type: 'Point',
			coordinates: [this.axes.x.values[0], this.axes.y.values[0]]
		};
	}
}

export class VerticalProfile extends Base<VertProfDomain> {
	_axesNormalize() {
		return { ...this.axes, z: normalizeNumAxis(this.axes.z) };
	}
	declare axes: {
		x: { values: [number] } & WithBounds<[number, number]>;
		y: { values: [number] } & WithBounds<[number, number]>;
		z: { values: number[] } & WithBounds<number[]>;
		t?: { values: [string] } & WithBounds<[string, string]>;
	};

	constructor(domain: VertProfDomain) {
		super({ ...domain, axes: { ...domain.axes, z: denormalizeNumAxis(domain.axes.z) } });
	}
	get geometry(): PointGeometry {
		return {
			type: 'Point',
			coordinates: [this.axes.x.values[0], this.axes.y.values[0]]
		};
	}

	_reproject(referencing: Referencing): this {
		[this.axes.x.values[0], this.axes.y.values[0]] = referencing.crs([
			this.axes.x.values[0],
			this.axes.y.values[0]
		]);
		this.axes.z.values = this.axes.z.values.map(referencing.vrs.bind(referencing));

		if (this.axes.t) this.axes.t.values[0] = referencing.trs(this.axes.t.values[0]);
		return this;
	}
}
