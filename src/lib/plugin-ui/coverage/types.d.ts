import { Coverage } from '#lib/core/index.ts';
import type { Theme } from '../css/utils';
import type {
	EdrParameterProperties,
	CustomDate,
	DataRow,
	OnIndicesChange
} from '#lib/core/index.js';
import type { LinearRing } from 'coveragejson';
import type { AxisResolver } from '#lib/core/index.js';

export type PrimitiveColor = Record<Theme, string> | string;
export interface Color<T extends string | object = string | object> {
	default: Extract<PrimitiveColor, T>;
	[x: string]: Extract<PrimitiveColor, T>;
}
export type Colors = Record<string, Color>;
export type Accessor = { key: string } | { value: string };

export interface CoverageProps<D extends Domain = Domain> {
	data: Coverage<D> | ReturnType<Coverage<D>['toJSON']>;
	colors?: Colors;
	referencing?: Referencing;
	onIndicesChange?: OnIndicesChange;
	/**
	 * @default {parameters:true,parameterGroups:true}
	 */
	show?: Record<'parameters' | 'parameterGroups', boolean>;
	id?: string;
	axisNames?: Record<string, Indices>;
	config?: Config;
	labels?: Partial<Record<'title' | 'description', Accessor>>;
	getPolygonLabel?: GetPolygonLabel;
	/**
	 * Callback to be executed once for NdArrays and as needed for TiledNdArrays
	 * @param id The name of the range
	 * @param range The range class
	 */
	onRangeLoad?(id: string, range: Range): void;
}

export interface RangeStatistics extends Pick<EdrParameterProperties, 'data-type'> {
	/**
	 * Defaults to null for string NdArrays
	 */
	min?: number | null;
	/**
	 * Defaults to null for string NdArrays
	 */
	max?: number | null;
	/**
	 * The middle value of the values
	 */
	median?: string | number | null;
	/**
	 * The average of the NdArray
	 */
	mean?: number | null;
	/**
	 * Provided a categoryEncoding object, calculate the bins
	 */
	frequency?: Frequencies;
	/**
	 * Total count of values
	 */
	totalSize: number;
}
export type Data = Array<DataRow>;

/**
 * The currently highlighted data points
 */
export type Tooltip = Array<DataRow>;

type Axes = Map<Axis, number>;
export type ChartDimension = 'x' | 'fx' | 'fy' | 'series';

export type Axis = 'x' | 'y' | 'composite' | 'z' | 't';

/**
 * Polygons are very verbose which can result in undesirable layouts especially in tooltips
 * So use this function to get a label for the Polygon
 */
export type GetPolygonLabel = (index: number, ring: LinearRing) => string;

/**
 * How the chart axes are configured
 */
export type Config = Partial<Record<ChartDimension, Axis>>;

export type View = 'chart' | 'table' | 'parameter' | 'parameter-group';
export type AxesSize = Map<Axis, number>;

/**
 * Count of how values are in one category
 */
export type Frequencies = Record<string, number>;

export type ExtendedAxisResolver = (
	data: DataRow,
	...args: Parameters<AxisResolver>
) => ReturnType<AxisResolver> | CustomDate;
