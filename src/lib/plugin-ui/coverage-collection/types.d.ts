import type { CoverageCollection } from '#lib/core/index.ts';
import type { DomainTypes } from 'coveragejson';
import type { Config, CoverageProps } from '../coverage/types';

export interface CoverageCollectionProps extends Pick<CoverageProps, 'colors' | 'axisNames'> {
	data: CoverageCollection | ReturnType<CoverageCollection['toJSON']>;
	config?: Record<NonNullable<DomainTypes>, Config>;
}
