import type { ExtendedAxisResolver } from '../coverage/types';
export * from '../coverage/types';
export interface Props {
	data: Range | ReturnType<Range['toJSON']> | NdArray | DataRow[];
	axesSize?: Record<string, number>;
	resolver?: ExtendedAxisResolver;
	/**
	 * Check for a `${key}:cat` on each row
	 */
	categoric?: boolean;
	key: string;
	totalSize?: number;
	labels?: Partial<Record<string, string | undefined>>;
	flatKey?: string;
}
