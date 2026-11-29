import type { BBox, Feature, MultiPolygon, Polygon } from 'geojson';
import type { Grid as GridDomain, WithBounds } from 'coveragejson';
import type { Referencing } from '../referencing.ts';
import { BaseDomain } from './base-domain.ts';
import combine from '@turf/combine';
import {
	denormalizeNumAxis,
	normalizeNumAxis,
	numAxisIsNormalized,
	calcNumAxisBounds,
	isUndefined
} from './utils.ts';
import bboxPolygon from '@turf/bbox-polygon';
import { axisOptionsToList, indexOfNearest } from '../utils.ts';
import type { GraduatedIndices, Indices, Reference } from '../types';
import intersects from '@turf/boolean-intersects';
export class Grid extends BaseDomain<GridDomain> {
	#normalize(axisName: 'x' | 'y' | 'z') {
		if (!this.axes[axisName]) return;
		this.axes[axisName] = normalizeNumAxis(this.axes[axisName]);
	}

	_reproject(referencing: Referencing): this {
		const [xvals, yvals] = [this.x, this.y];
		const xIsNormalized = numAxisIsNormalized(this.axes.x);
		const yIsNormalized = numAxisIsNormalized(this.axes.y);

		this.axes.x = { values: [] };
		this.axes.y = { values: [] };

		for (let i = 0; i < Math.max(xvals.length, yvals.length); i++) {
			const [x, y] = [xvals[i], yvals[i]];
			if (x !== undefined && y !== undefined) {
				[this.axes.x.values[i], this.axes.y.values[i]] = referencing.crs([x, y]);
				continue;
			}

			// Get the last values
			if (isUndefined(x)) {
				this.axes.y.values[i] = referencing.crs([xvals[xvals.length - 1], y])[1];
				continue;
			}
			if (isUndefined(y)) [this.axes.x.values[i]] = referencing.crs([x, yvals[yvals.length - 1]]);
		}
		if (xIsNormalized) this.#normalize('x');
		if (yIsNormalized) this.#normalize('y');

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
		if (!this.axes.z) return [];
		return denormalizeNumAxis(this.axes.z).values;
	}

	normalize() {
		this.#normalize('x');
		this.#normalize('y');
		this.#normalize('z');
		return this;
	}
	denormalize(): Omit<this, 'axes'> & {
		axes: {
			x: { values: number[] } & WithBounds<number[]>;
			y: { values: number[] } & WithBounds<number[]>;
			z?: ({ values: number[] } & WithBounds<number[]>) | undefined;
			t?: ({ values: string[] } & WithBounds<string[]>) | undefined;
		};
	} {
		this.axes.x = denormalizeNumAxis(this.axes.x);
		this.axes.y = denormalizeNumAxis(this.axes.y);
		if (this.axes.z) this.axes.z = denormalizeNumAxis(this.axes.z);
		//@ts-expect-error compat issue
		return this;
	}
	get geometry(): MultiPolygon {
		const {
			features: [feature]
		} = combine({ type: 'FeatureCollection', features: this.polygons });
		return feature.geometry as MultiPolygon;
	}
	get x() {
		return denormalizeNumAxis(this.axes.x).values;
	}
	get y() {
		return denormalizeNumAxis(this.axes.y).values;
	}

	/**
	 * @todo consider the cell values as the midpoints instead of edges
	 */
	get bboxes(): BBox[] {
		this.axes.x = denormalizeNumAxis(this.axes.x);
		this.axes.y = denormalizeNumAxis(this.axes.y);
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
			indices.set('x', indexOfNearest(this.x, ref[0])).set('y', indexOfNearest(this.y, ref[1]));
			[, , zRef] = ref;
		}
		if (!isUndefined(zRef)) indices.set('z', this.zIndex(zRef));
		if (typeof ref === 'string') indices.set('t', this.tIndex(ref));

		return indices;
	}
	get axesSize(): Map<'x' | 'y' | 'z' | 't', number> {
		return new Map()
			.set('x', this.x.length)
			.set('y', this.y.length)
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
			const x = this.x.findIndex((v) => v >= xmin && v <= xmax);
			if (x >= 0) results.x.push(x);
			const y = this.y.findIndex((v) => v >= ymin && v <= ymax);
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
