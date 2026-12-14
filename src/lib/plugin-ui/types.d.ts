import type { Coverage } from '#lib/core/coverage.js';
import type {
	OnIndicesChange,
	Indices,
	EdrParameterProperties,
	CustomDate,
	DataRow,
	Referencing
} from '#lib/core/index.js';
import type { Domain, LinearRing } from 'coveragejson';
import type { ChartState } from 'layerchart';
import type { AxisResolver } from '#lib/core/index.js';
import type { Theme } from './css/utils.ts';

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
 * An object to customize the color of chart splines and points
 */
export type Colors = Record<string, ParameterColor>;
export type Color = Record<Theme, string> | string;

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
	data: Coverage<D> | ReturnType<Coverage<D>['toJSON']>;
	colors?: Colors;
	/**
	 * The referencing property from a CoverageCollection
	 */
	referencing?: Referencing;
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
	getPolygonLabel?: GetPolygonLabel;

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
	labels: Partial<Record<string, string>> | undefined;
}

export type ExtendedAxisResolver = (
	data: DataRow,
	...args: Parameters<AxisResolver>
) => ReturnType<AxisResolver> | CustomDate;

export type Theme = 'light' | 'dark';
