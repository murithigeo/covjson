import type { Coverage } from '#lib/core/coverage.js';
import type {
	OnIndicesChange,
	DataValue,
	Indices,
	EdrParameterProperties,
	CustomDate,
	DataRow
} from '#lib/core/index.js';
import type { Domain, LinearRing } from 'coveragejson';
import type { ChartState } from 'layerchart';
import type { AxisResolver } from '#lib/core/index.js';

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
 *
 */
export interface Formatters {
	/**
	 * Format the value of a parameter
	 * @param key The parameter name
	 * @param val The value to format
	 * If undefined is returned, the internal formatter is used
	 */
	value?: (key: string, val: DataValue) => string | undefined;
	/**
	 * Format an axis value
	 * @param index the index of the ring within the composite axis values
	 * @param ring The Polygon ring
	 * @example (d,i,v)=>["Germany","Kenya"][i]
	 */

	polygonName?: (index: number, ring: LinearRing) => string;
}

/**
 * An object to customize the color of chart splines
 */
export type Colors = Record<string, ParameterColor>;
export type Color = Record<Mode, string> | string;

interface ParameterColor<T extends string | object = string | object> {
	/**
	 * The default color
	 * If the parameter is categorical, it will be used as fallback
	 */
	default: Extract<Color, T>;
	[x: string]: Extract<Color, T>;
}

/**
 * How the chart axes are configured
 */
export type Config = Partial<Record<ChartDimension, Axis>>;

export interface CoverageProps<D extends Domain = Domain> {
	coverage: Coverage<D> | ReturnType<Coverage<D>['toJSON']>;

	/**
	 * Colors for the chart splines
	 */
	colors?: Colors;
	/**
	 * Callback to execute when the current Coverage indices change. Mostly when hovering over chart point
	 */
	onIndicesChange?: OnIndicesChange;
	/**
	 *  @todo show badge that parameter belongs to particular ParameterGroup
	 */
	show?: Record<'parameters' | 'parameterGroups', boolean>;
	/**
	 * Id for the component
	 */
	id?: string;
	/**
	 * Which axis values to load etc
	 */
	axisNames?: Record<string, Indices>;
	config?: Config;
	formatters?: Formatters;

	labels?: Partial<
		Record<
			'title' | 'description',
			| {
					/**
					 * Value exists on Coverage
					 */
					key: string;
			  }
			| {
					/**
					 * Literal value
					 */
					value: string;
			  }
		>
	>;
}

export type View = 'chart' | 'table' | 'parameter';
export type AxesSize = Map<Axis, number>;

export type DataViewProps = {
	view: View;
	parameter: string;
};

/**
 * Count of how values are in one category
 */
export type Frequencies = Record<string, number>;
export interface TooltipProps {
	series: Axis | undefined;
	context: ChartState<DataRow>;
	/**
	 * The current active parameter
	 */
	active: string;
}

export type ExtendedAxisResolver = (
	...args: Parameters<AxisResolver>
) => ReturnType<AxisResolver> | CustomDate;

export type Theme = 'light' | 'dark';
