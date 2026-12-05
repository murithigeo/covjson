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
 * Internal resolver for an axis index.
 * When chart is set, //@todo check
 * @param chart Sometimes if the value contains a datetime value, we wanna get a Date instance
 */
export type AxisResolver = (
	a: Axis,
	i: number,
	chart: boolean
) => string | number | Record<Axis, string | CustomDate> | undefined;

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

interface ParameterColor {
	/**
	 * The default color
	 * If the parameter is categorical, it will be used as fallback
	 */
	default: string;
	[x: string]: string;
}

/**
 * How the chart axes are configured
 */
export type Config = Partial<Record<ChartDimension, Axis>>;

export interface CoverageProps<D extends Domain = Domain> {
	coverage: Coverage<D> | ReturnType<Coverage<D>['toJSON']>;
	/**
	 * Only show these parameters
	 * Defaults to all range keys
	 */
	selected?: string[];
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
	formatters?: Formatters<D>;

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
		> & {
			/**
			 * Where the key is the axis name
			 */
			[x: string]: Record<'title' | 'unit', string>;
		}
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
export type Frequencies = Map<string, number>;
export interface TooltipProps {
	series: Axis | undefined;
	context: ChartState<DataRow>;
	/**
	 * The current active parameter
	 */
	active: string;
}

export interface TableProps extends Partial<Pick<RangeStatistics, 'totalSize'>> {
	stats?: Pick<RangeStatistics, 'totalSize'>;
	data: Data;
	categoric: boolean;
	key: string;
}
