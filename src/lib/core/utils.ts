import type { BBox } from 'geojson';
import type { Indices } from './types.ts';
import bboxPolygon from '@turf/bbox-polygon';
import { NameSpaces } from './constants.ts';

/**
 * @see https://github.com/Reading-eScience-Centre/covutils/blob/master/src/array.ts
 * @author letmaik
 */
/**
 * Copyright (c) 2016 The University of Reading
 * All rights reserved.

 * Redistribution and use in source and binary forms, with or without
 * modification, are permitted provided that the following conditions
 * are met:
 * 1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.
 * 2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in the
   documentation and/or other materials provided with the distribution.
 * 3. The name of the author may not be used to endorse or promote products
   derived from this software without specific prior written permission.

 * THIS SOFTWARE IS PROVIDED BY THE AUTHOR ``AS IS'' AND ANY EXPRESS OR
 * IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES
 * OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.
 * IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY DIRECT, INDIRECT,
 * INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT
 * NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
 * DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
 * THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
 * (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
 * THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
 */

export type MinMax = [number, number];
export function minMax(arr: (number | null)[]): MinMax {
	return [Math.min(...(arr as number[])), Math.max(...(arr as number[]))];
}

/**
 * Return the indices of the two neighbors in the sorted array closest to the given number.
 * @param {Array<number>} a The array to search through. Must be sorted, ascending or descending.
 * @param {number} x The target number.
 * @return {[lo,hi]} The indices of the two closest values, may be equal.
 *   If `x` exists in the array, both neighbors point to `x`.
 *   If `x` is lower (greater if descending) than the first value, both neighbors point to 0.
 *   If `x` is greater (lower if descending) than the last value, both neighbors point to the last index.
 */
export function indicesOfNearest(a: number[], x: number): [number, number] {
	if (a.length === 0) {
		throw new Error('Array must have at least one element');
	}
	let lo = -1;
	let hi = a.length;
	const ascending = a.length === 1 || a[0] < a[1];
	// we have two separate code paths to help the runtime optimize the loop
	if (ascending) {
		while (hi - lo > 1) {
			const mid = Math.round((lo + hi) / 2);
			if (a[mid] <= x) {
				lo = mid;
			} else {
				hi = mid;
			}
		}
	} else {
		while (hi - lo > 1) {
			const mid = Math.round((lo + hi) / 2);
			if (a[mid] >= x) {
				// here's the difference
				lo = mid;
			} else {
				hi = mid;
			}
		}
	}
	if (a[lo] === x) hi = lo;
	if (lo === -1) lo = hi;
	if (hi === a.length) hi = lo;
	return [lo, hi];
}

/**
 * Return the index of the value closest to the given number in a sorted array.
 * @param {Array<number>} a The array to search through. Must be sorted, ascending or descending.
 * @param {number} x The target number.
 * @return {number} The array index whose value is closest to `x`.
 *   If `x` happens to be exactly between two values, then the lower index is returned.
 */
export function indexOfNearest(a: number[], x: number): number {
	const i = indicesOfNearest(a, x);
	const lo = i[0];
	const hi = i[1];
	if (Math.abs(x - a[lo]) <= Math.abs(x - a[hi])) {
		return lo;
	} else {
		return hi;
	}
}

export function cartesianProduct<T>(...args: T[][]): T[][] {
	return args.reduce<T[][]>((a, b) => a.flatMap((d) => b.map((e) => [...d, e])), [[]]);
}

/**
 * https://github.com/bobbyhadz/typescript-make-property-required/blob/main/src/index.ts
 */
export type WithRequiredProperty<Type, Key extends keyof Type> = Type & {
	[Property in Key]-?: Type[Property];
};

/**
 * Convert {@link Indices} to a list of numbers
 */
export function axisOptionsToList(size?: number, opts?: Indices): number[] {
	if (typeof opts === 'number') opts = [opts];
	if (!opts) opts = [];
	else if (opts === true) opts = [...Array(size).keys()];
	if (!Array.isArray(opts)) {
		const { start, stop = size ?? 0, step = 1 } = opts;
		opts = [];
		for (let i = 0; i <= Math.floor(Math.abs(stop - start) / step); i++) {
			opts.push(start + step * i);
		}
	}
	return opts;
}

export function bboxToPolygon(bbox: BBox) {
	let z: Exclude<Indices, number[] | boolean> | undefined = undefined;
	if (bbox.length === 6) {
		z = { start: bbox[2], stop: bbox[5] };
		bbox.splice(bbox[2]);
		bbox.splice(bbox[5]);
	}
	return { polygon: bboxPolygon(bbox as BBox).geometry, z };
}

export function getLdContext(doc: object): string | Record<string, unknown> | undefined {
	if ('@context' in doc && doc['@context']) return doc['@context'];
	return NameSpaces.covjson;
}

export const getFlatKey = (key: string) => key.replaceAll('.', Symbol('~').toString());
