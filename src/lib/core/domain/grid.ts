import type { BBox, Feature, MultiPolygon, Polygon } from 'geojson';
import type { Grid as GridDomain, RegularlySpacedAxis } from 'coveragejson';
import type { Referencing } from '../referencing.ts';
import { BaseDomain } from './base-domain.ts';
import combine from '@turf/combine';
import {
	denormalizeNumAxis,
	numAxisIsNormalized,
	calcNumAxisBounds,
	isUndefined,
	normalizeNumAxis
} from './utils.ts';
import bboxPolygon from '@turf/bbox-polygon';
import { axisOptionsToList, indexOfNearest } from '../utils.ts';
import type { GraduatedIndices, Indices, Reference } from '../types';
import intersects from '@turf/boolean-intersects';

export class Grid extends BaseDomain<GridDomain> {
	declare axes: GridDomain['axes'] & {
		x: Exclude<GridDomain['axes']['x'], RegularlySpacedAxis>;
		y: Exclude<GridDomain['axes']['y'], RegularlySpacedAxis>;
		z: Exclude<GridDomain['axes']['z'], RegularlySpacedAxis>;
	};
	constructor(domain: GridDomain) {
		super({
			...domain,
			axes: {
				...domain.axes,
				x: denormalizeNumAxis(domain.axes.x),
				y: denormalizeNumAxis(domain.axes.y),
				z: domain.axes.z ? denormalizeNumAxis(domain.axes.z) : undefined
			}
		});
	}
	_axesNormalize() {
		return {
			...this.axes,
			x: normalizeNumAxis(this.axes.x),
			y: normalizeNumAxis(this.axes.y),
			z: this.axes.z && normalizeNumAxis(this.axes.z)
		};
	}
	resolveAxisIndex(axis: 'x' | 'y' | 'z' | 't', i: number): string | undefined {
		const value = this.axes[axis]?.values.at(i);
		if (isUndefined(value) || typeof value === 'string') return value;
		const unit = this.referencing?.csAxes.get(axis)?.unit;
		if (!unit) return value.toString();
		return unit.format(value);
	}

	_reproject(referencing: Referencing): this {
		const [xlast, ylast] = [this.axes.x.values.at(-1)!, this.axes.y.values.at(-1)!];
		for (let i = 0; i < Math.max(this.axes.x.values.length, this.axes.y.values.length); i++) {
			const [x, y] = [this.axes.x.values[i], this.axes.y.values[i]];
			if (!isUndefined(x) && !isUndefined(y)) {
				[this.axes.x.values[i], this.axes.y.values[i]] = referencing.crs([x, y]);
				continue;
			}

			// Get the last values
			if (isUndefined(x)) {
				[, this.axes.y.values[i]] = referencing.crs([xlast, y]);
				continue;
			}
			if (isUndefined(y)) [this.axes.x.values[i]] = referencing.crs([x, ylast]);
		}

		if (this.axes.z) {
			if (numAxisIsNormalized(this.axes.z)) {
				[this.axes.z.start, this.axes.z.stop] = [this.axes.z.start, this.axes.z.stop].map((v) =>
					referencing.vrs(v)
				);
			} else {
				this.axes.z.values = this.axes.z.values.map((v) => referencing.vrs(v));
			}
		}
		if (this.axes.t) this.axes.t.values = this.axes.t.values.map((v) => referencing.trs(v));

		return this;
	}

	get t() {
		if (!this.axes.t) return [];
		return this.axes.t?.values.map((v) => v);
	}
	get z(): number[] {
		return this.axes.z?.values || [];
	}

	get geometry(): MultiPolygon {
		const {
			features: [feature]
		} = combine({ type: 'FeatureCollection', features: this.polygons });
		return feature.geometry as MultiPolygon;
	}

	/**
	 * @todo consider the cell values as the midpoints instead of edges
	 */
	get bboxes(): BBox[] {
		if (!this.axes.x.bounds) this.axes.x.bounds = calcNumAxisBounds(this.axes.x.values);
		if (!this.axes.y.bounds) this.axes.y.bounds = calcNumAxisBounds(this.axes.y.values);
		const bboxes: BBox[] = [];
		// Directly loops over the dimensions—perfect for grid calculations
		for (let x = 0; x < this.axes.x.values.length; x++) {
			const xMin = this.axes.x.bounds[2 * x];
			const xMax = this.axes.x.bounds[2 * x + 1];

			for (let y = 0; y < this.axes.y.values.length; y++) {
				const yMin = this.axes.y.bounds[2 * y];
				const yMax = this.axes.y.bounds[2 * y + 1];

				bboxes.push([xMin, yMin, xMax, yMax]);
			}
		}
		return bboxes;
	}
	getPolygonAtIndices(xIndex = 0, yIndex = 0) {
		this.axes.x = denormalizeNumAxis(this.axes.x);
		if (!this.axes.x.bounds) this.axes.x.bounds = calcNumAxisBounds(this.axes.x.values);
		this.axes.y = denormalizeNumAxis(this.axes.y);
		if (!this.axes.y.bounds) this.axes.y.bounds = calcNumAxisBounds(this.axes.y.values);

		const [xmin, xmax] = [this.axes.x.bounds[2 * xIndex], this.axes.x.bounds[2 * xIndex + 1]];
		const [ymin, ymax] = [this.axes.y.bounds[2 * yIndex], this.axes.y.bounds[2 * yIndex + 1]];
		return bboxPolygon([xmin, ymin, xmax, ymax]).geometry;
	}
	get polygons(): Feature<Polygon>[] {
		return this.bboxes.map((bbox) => bboxPolygon(bbox));
	}

	queryIndices(ref: Reference): Map<'x' | 'y' | 'z' | 't', number> {
		const indices = new Map().set('x', 0).set('y', 0).set('z', 0).set('t', 0);
		let zRef = typeof ref === 'number' ? ref : undefined;
		if (Array.isArray(ref)) {
			indices
				.set('x', indexOfNearest(this.axes.x.values, ref[0]))
				.set('y', indexOfNearest(this.axes.y.values, ref[1]));
			[, , zRef] = ref;
		}
		if (!isUndefined(zRef)) indices.set('z', this.zIndex(zRef));
		if (typeof ref === 'string') indices.set('t', this.tIndex(ref));

		return indices;
	}
	get axesSize(): Map<'x' | 'y' | 'z' | 't', number> {
		return new Map()
			.set('x', this.axes.x.values.length)
			.set('y', this.axes.y.values.length)
			.set('t', this.t.length)
			.set('z', this.z.length);
	}
	_constraintsFromBbox({
		polygon,
		z
	}: {
		polygon: Polygon;
		z: GraduatedIndices | undefined;
	}): Record<string, Indices> {
		const results: Record<string, number[]> = {};
		const bboxes = this.bboxes;

		results.x = [];
		results.y = [];
		for (const bbox of bboxes) {
			const matches = intersects(bboxPolygon(bbox), polygon);
			if (!matches) continue;
			const [xmin, ymin, xmax, ymax] = bbox; // the bounds
			const x = this.axes.x.values.findIndex((v) => v >= xmin && v <= xmax);
			if (x >= 0) results.x.push(x);
			const y = this.axes.y.values.findIndex((v) => v >= ymin && v <= ymax);
			if (y >= 0) results.y.push(y);
		}

		results.z = axisOptionsToList(this.axesSize.get('z'), z);
		results.t = axisOptionsToList(this.axesSize.get('t'), true);
		return results;
	}

	_applySubset(indices: Map<string, Set<number>>): this | undefined {
		const { x, y } = Object.fromEntries(indices);
		if (!x.size || !y.size) return undefined;

		this.axes.x = denormalizeNumAxis(this.axes.x);
		this.axes.y = denormalizeNumAxis(this.axes.y); // Remember to use old bounds
		if (this.axes.z) this.axes.z = denormalizeNumAxis(this.axes.z);
		if (!this.axes.x.bounds) this.axes.x.bounds = calcNumAxisBounds(this.axes.x.values);
		if (!this.axes.y.bounds) this.axes.y.bounds = calcNumAxisBounds(this.axes.y.values);

		this.axes.x.values = this.axes.x.values.filter((_, i) => x.has(i));
		const xBoundIdx = [...x].flatMap((v) => [2 * v, 2 * v + 1]);
		this.axes.x.bounds = this.axes.x.bounds.filter((_, i) => xBoundIdx.includes(i));

		this.axes.y.values = this.axes.y.values.filter((_, i) => y.has(i));
		const yBoundIdx = [...y].flatMap((v) => [2 * v, 2 * v + 1]);
		this.axes.y.bounds = this.axes.y.bounds.filter((_, i) => yBoundIdx.includes(i));

		return this;
	}
}
