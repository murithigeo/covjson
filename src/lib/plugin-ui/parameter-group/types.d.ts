import { ParameterGroup } from '#lib/core/index.ts';

export interface ParameterGroupProps {
	data: ParameterGroup | CoverageJSON.ParameterGroup;
	onMemberClick?(id: string): void;
}
