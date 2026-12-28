import type { RegularlySpacedAxis } from 'coveragejson';

export function isMonotonic(
	axis:
		RegularlySpacedAxis | { values: Array<string | number> } | undefined | Array<string | number>
): boolean {
	if (!axis || !('values' in axis)) return true;
	let values: number[];
	const parseValue = (v: string | number) => (typeof v === 'number' ? v : new Date(v).getTime());
	if (Array.isArray(axis)) {
		values = axis.map((v) => parseValue(v));
	} else values = axis.values.map((v) => parseValue(v));
	return values.every((e, i, a) => (i ? e > a[i - 1] : true));
}

console.log(isMonotonic(['2010', '2021', '2009']));
