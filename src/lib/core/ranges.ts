import type {
	TileSet,
	ValuesNdArray,
	TiledNdArray,
	NdArray,
	StringNdArray,
	NumberNdArray
} from 'coveragejson';
import ndarray, { type NdArray as NdArr } from 'ndarray';
import { parseTemplate } from 'url-template';
import { load } from './load.ts';
import { assign } from 'ndarray-ops';
import { cartesianProduct } from './utils.ts';
import { TilesetNotFound } from './error.ts';
import type { DataValue, QueryOptions, RangeIndices, RangeOptions } from './types.ts';
import { isNull } from './domain/index.ts';
import Template from './template.ts';

export class Range<T extends DataValue = DataValue> extends Template<NdArray> {
	dataType: 'string' | 'float' | 'integer';
	type: 'NdArray' | 'TiledNdArray';
	shape: number[];
	axisNames: string[];
	totalSize: number;
	_ndarr: NdArr<[T | null, ...(T | null)[]]>;

	options: RangeOptions;
	tileSets?: TiledNdArray['tileSets'];
	constructor(ndarr: NdArray | ReturnType<Range['toJSON']>, options: RangeOptions = {}) {
		const { type, dataType, axisNames, ...props } = ndarr;
		super(props);
		this.type = type;
		this._properties = props;
		this.dataType = dataType;
		this.axisNames = axisNames || [];
		this.shape = this._shape(ndarr);
		if ('options' in props && typeof props.options === 'object' && props.options) {
			options = props.options;
		}
		this.options = options;

		this.totalSize =
			'totalSize' in props && typeof props.totalSize === 'number'
				? props.totalSize
				: this._totalSize(this.shape);
		//@ts-expect-error (don't prefill because of redundant checks on get)
		this._ndarr = ndarray(new Array(this.totalSize).fill(Infinity), ndarr.shape);
		if ('tileSets' in props) this.tileSets = props.tileSets;
		if ('values' in props) {
			this._appendRange(this.shape, Array(this.shape.length).fill(0), {
				...props,
				type: 'NdArray',
				dataType,
				shape: this.shape,
				values: props.values,
				axisNames: this.axisNames
			} as ValuesNdArray<T>);
		}
	}

	toJSON(ssr = true) {
		const ssrProps = {
			totalSize: this.totalSize,
			values: [...this._ndarr.data],
			options: this.options
		};
		const data = {
			...this._properties,
			type: this.type,
			tileSets: this.tileSets,
			dataType: this.dataType,
			shape: this.shape,
			axisNames: this.axisNames
		};
		if (ssr) return { ...data, ssrProps };
		if (this.type === 'NdArray') {
			return {
				type: this.type,
				dataType: this.dataType,
				values: this.values,
				axisNames: this.axisNames,
				shape: this.shape
			} as NumberNdArray | StringNdArray;
		}
		return {
			...this._properties,
			type: 'TiledNdArray',
			dataType: this.dataType,
			axisNames: this.axisNames,
			shape: this.shape,
			tileSets: this.tileSets!
		} as TiledNdArray;
	}

	get values(): [T | null, ...(T | null)[]] {
		//@ts-expect-error mismatch
		return this._ndarr.data.map((v) => {
			if (typeof v === 'string') return v;
			if (Number.isFinite(v)) return v;
			return null;
		});
	}
	_totalSize(shape: number[]): number {
		if (!shape.length) return 1;
		return shape.reduce((l, r) => l * r);
	}
	_shape(ndarr: NdArray | TiledNdArray | ReturnType<Range['toJSON']>): number[] {
		if (ndarr.type === 'TiledNdArray') return ndarr.shape;
		if (ndarr.shape) return ndarr.shape;
		if ('values' in ndarr) return [ndarr.values.length];
		return [0];
	}
	/**
	 *
	 * Convert named axis indices into a list array.
	 * If a element of the "shape" has no key in the argument, then a zero is initialized
	 * If the indices exceed the maximum corresponding value in the shape, they are "coerced back" into maximum
	 * @example
	 * const indices=new NdArr(...,axisNames:["t","x","y"]).reduceIndices({x:20,y:1})
	 * indices=[0,20,1]
	 */
	_normalizeNamedIndices(indices: Exclude<RangeIndices, number>): number[] {
		if (!this.axisNames.length) return [0];
		if (!(indices instanceof Map)) indices = new Map(Object.entries(indices));
		return this.axisNames
			.map((name) => indices.get(name) ?? 0)
			.map((v, i) => {
				if (v < 0) v = 0;
				const shape = this.shape[i];
				if (v >= shape) v = shape - 1;
				indices.set([...this.axisNames][i], v); // Modify map so that data has correct indices
				return v;
			});
	}
	_nameNormalizedIndices(indices: number[]): Map<string, number> {
		return new Map(this.axisNames.map((an, i) => [an, indices[i]]));
	}

	/**
	 * copies a ndarray into the master ndarray in place
	 * @param tile The tile indices of the range
	 */
	_appendRange(
		tileShape: TileSet['tileShape'],
		tile: number[],
		range: ValuesNdArray<T> | Exclude<NdArray, TiledNdArray>
	) {
		const offsets = tile.map((v, i) => v * this._fillNulls(tileShape)[i]);
		assign(
			this._ndarr.lo(...offsets).hi(...(range.shape || this.shape)),
			ndarray(range.values, range.shape)
		);
	}
	/**
	 * Get the tile which best matches the indices
	 */
	_getBestTile(tileSet: TileSet, indices: number[]): number[] {
		return indices.map((idx, i) => {
			const tileSize = this._fillNulls(tileSet.tileShape)[i];
			const tileIdx = Math.floor(idx / tileSize);
			const maxTileIdx = Math.ceil(this.shape[i] / tileSize) - 1;
			// guard: tile index can never exceed the number of tiles on this axis
			return Math.min(tileIdx, maxTileIdx);
		});
	}
	_fillNulls(tileShape: TileSet['tileShape']): number[] {
		return tileShape.map((v, i) => v ?? this.shape[i]);
	}
	/**
	 *
	 */
	_intersects(indices: number[]) {
		return this.tileSets!.filter(({ tileShape }) =>
			this._fillNulls(tileShape).every((v, i) => indices[i] < v)
		);
	}
	_tileSetEffort(tileSet: TileSet) {
		return this._fillNulls(tileSet.tileShape).reduce((l, r) => l * r);
	}
	async _loadTileSet(indices: number[], abortSignal?: AbortSignal): Promise<void> {
		const [bestMatch] = this._intersects(indices).sort(
			(a, b) => this._tileSetEffort(a) - this._tileSetEffort(b)
		);
		if (!bestMatch) throw new TilesetNotFound(indices);
		const tiles: number[][] = this.options.eagerLoad
			? this._getTileCombos(bestMatch)
			: [this._getBestTile(bestMatch, indices)];
		const template = parseTemplate(bestMatch.urlTemplate);
		const urls = tiles
			.map((tile) => Object.fromEntries(this._nameNormalizedIndices(tile).entries()))
			.map((d) => template.expand(d));
		const ranges = await Promise.all(urls.map((url) => load<ValuesNdArray<T>>(url, abortSignal)));
		ranges.forEach((range, i) => this._appendRange(bestMatch.tileShape, tiles[i], range));
	}

	_getTileCombos({ tileShape }: TileSet): number[][] {
		const uniqueCombos = this._fillNulls(tileShape)
			.map((shape, i) => Math.ceil(this.shape[i] / shape)) // Get max allowable length for axis
			.map((shape) => [...Array(shape).keys()]); // Generate an array of all possible indices for axis
		return cartesianProduct<number>(...uniqueCombos).map((combo) =>
			this.axisNames.map((_, i) => combo[i])
		);
	}
	async get(
		indices: RangeIndices,
		opts?: Pick<QueryOptions, 'signal'> & { cb?: (range: Range) => void }
	): Promise<T | null> {
		if (!Array.isArray(indices)) indices = this._normalizeNamedIndices(indices);
		let value = this._ndarr.get(...indices);

		if (!Number.isFinite(value) && this.type === 'TiledNdArray') {
			await this._loadTileSet(indices, opts?.signal);
			opts?.cb?.(this);
			value = this._ndarr.get(...indices);
		}
		return value;
	}
	async loadEverything(): Promise<void> {
		const tileset = this.tileSets?.find((ts) => ts.tileShape.every((v) => isNull(v)));
		const ts = (tileset: TileSet) => ({
			tileShape: tileset.tileShape,
			tile: Array(tileset.tileShape.length).fill(0)
		});
		if (tileset) {
			const v_1 = await load<StringNdArray | NumberNdArray>(tileset.urlTemplate);
			const { tileShape, tile } = ts(tileset!);
			this._appendRange(tileShape, tile, v_1);
		}
		const indices = this.shape.map((d) => [...Array(d).keys()]);
		const prod = cartesianProduct(...indices);
		await Promise.all(prod.map((idx) => this.get(idx)));
	}
}

export function isNdArray(doc: CoverageJSON.CoverageJSON): doc is NdArray {
	return doc.type === 'TiledNdArray' || doc.type === 'NdArray';
}
