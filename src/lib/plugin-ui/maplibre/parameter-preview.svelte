<script lang="ts">
	import type { Parameter } from '#lib/core/index.ts';
	import * as Item from '#lib/components/ui/item/index.ts';
	import type { Colors, ParameterColor } from '../types';

	interface Props {
		key: string;
		parameter: Parameter;
		colors?: ParameterColor;
		onCheckedChange?(): void;
	}
	let { key, parameter, colors, onCheckedChange }: Props = $props();
</script>

<Item.Root size="sm">
	<Item.Media></Item.Media>
</Item.Root>
