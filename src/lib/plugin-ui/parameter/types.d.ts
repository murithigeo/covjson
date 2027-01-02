import type { Parameter } from '#lib/core/index.ts';
import type { Color, RangeStatistics } from '../coverage/types';
export interface ParameterProps {
	data: Parameter | ReturnType<Parameter['toJSON']>;
	stats?: RangeStatistics;
	color?: Color<string> | Color<object>;
	showTitle?: boolean;
	key?: string;
}
