import type { Color } from '../types';

export const AxisLabels = {
	t: 'Date-Time',
	get composite() {
		return this.t;
	}, // We use the t element for the chart
	x: 'Longitude',
	y: 'Latitude',
	z: 'Height'
} as const;

export const defaultColor: Exclude<Color, string> = {
	dark: 'white',
	light: 'black'
};
