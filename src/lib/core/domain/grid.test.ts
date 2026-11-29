import { describe, it, expect } from 'vitest';
import type { Grid as G } from 'coveragejson';
import { denormalizeNumAxis } from './utils';
import { Grid } from './grid';
import { load } from '../load';
import { Coverage } from '../coverage';
import { bboxToPolygon } from '../utils';

const grid = await load<G>('https://covjson.org/playground/coverages/grid-domain-bng.covjson').then(
	(domain) => new Grid(domain)
);
describe('Axes [de]normalization', () => {
	const g1 = grid.clone().denormalize();
	it('denormalizes axes', () => {
		expect(g1.axes.x).toEqual({
			values: expect.arrayContaining(denormalizeNumAxis(grid.axes.x).values)
		});
		expect(g1.axes.y).toEqual({
			values: expect.arrayContaining(denormalizeNumAxis(grid.axes.y).values)
		});
	});
	it('normalizes axes if possible', () => {
		const g2 = grid.clone();
		g2.axes.z = { values: [20, 24, 40] };
		g2.normalize();

		expect(g2.axes.x).toEqual(grid.axes.x);
		expect(g2.axes.y).toEqual(grid.axes.y);
		expect(g2.axes.z).toEqual({ values: expect.arrayContaining([20, 24, 40]) });
	});
});
describe.skip('Axes Bounds', () => {});
describe('Reprojection', async () => {
	const clone = (
		await new Grid({
			type: 'Domain',
			domainType: 'Grid',
			axes: {
				x: { num: 6, start: 0, stop: -5 },

				y: { num: 5, start: 0, stop: 20 },
				z: { values: [10, 20, 30] },
				t: { values: ['2021', '2022', '2024'] }
			},
			referencing: [
				{
					coordinates: ['x', 'y'],
					system: { type: 'GeographicCRS', id: 'OGC:CRS84' }
				}
			]
		}).reproject({ crs: { id: 'EPSG:32737', z: false } })
	).denormalize();
	it('x/y unequal no. of elements are reprojected correctly', () => {
		const expectedX = [
			-4223032.968188589, -4341063.548049857, -4403892.922912131, -4406750.002024334,
			-4347530.238807505, -4478168.887842785
		];
		const expectedY = [
			10000000, 10721862.08474643, 11457178.300204441, 12197285.946212519, 12932369.047493774
		];
		clone.axes.x.values.forEach((d, i) => expect(d).toBeCloseTo(expectedX[i]));
		clone.axes.y.values.forEach((d, i) => expect(d).toBeCloseTo(expectedY[i]));
	});
	it.skip('returns normalized axis if was normalized', async () => {});
});
describe('Cloning', () => {
	it('toJSON returns unique values', () => {
		const clone = grid.clone();
		clone.axes.x = { values: [20, 30] };
		expect(grid.toJSON()).not.toEqual(clone.toJSON());
	});
});

describe('BBox/Polygon Generation', () => {
	it('Expect that the length of bboxes is exactly x.values.length-1*y.values.length', () => {
		//@ts-expect-error sure we can denormalize but for what
		const len = grid.axesSize.get('x') * grid.axesSize.get('y');
		expect(grid.bboxes.length).toBe(len);
		expect(grid.polygons.length).toBe(len);
	});
	it.each(grid.polygons.slice(0, 10).map((p, i) => [p, grid.bboxes[i]]))(
		'Expect that each polygon has a bbox property and the bounds are the values of the bboxes',
		(feature, bbox) => {
			expect(feature.bbox).toEqual(bbox);
		}
	);
});

describe('.subset', async () => {
	const grid = await Coverage.load<G>(
		'https://covjson.org/playground/coverages/grid-tiled.covjson'
	);

	it('.subsetByIndex', () => {
		const clone = grid.clone().domain.subset({ x: [0, 1, 3] });
		expect(clone?.axes.x).toMatchObject({ values: [-100, -77.77777777, -33.33333333] });
		expect(clone?.axes.y).toMatchObject(denormalizeNumAxis(grid.domain.axes.y));
	});
	it('.subsetByBbox', () => {
		const indices = grid.clone().domain._constraintsFromBbox(bboxToPolygon([0, -2, 42, 5]));
		expect(indices).toMatchObject({ x: [4, 5, 6] });
	});
	/**
	 * todo if no bounds, calc bounds and reproject them when required
	 */
	it('retains old bounds', () => {});
	it.skip('.subsetByBbox:3D');
});
