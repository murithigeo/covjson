<script>
	import * as Table from '#lib/components/ui/table/index.ts';
</script>

<Table.Root
	class="w-full table-auto [&_td]:border [&_td]:break-all [&_td]:whitespace-normal [&_th]:border [&_th]:break-all [&_th]:whitespace-normal"
>
	<Table.Header>
		<Table.Row>
			<Table.Head rowspan={2}>DomainType</Table.Head>
			<Table.Head>x</Table.Head>
			<Table.Head>series</Table.Head>
			<Table.Head>fx</Table.Head>
			<Table.Head>fy</Table.Head>
		</Table.Row>
		<Table.Row>
			<Table.Head>The x-axis of the chart</Table.Head>
			<Table.Head>Visualize multiple axis values at same time</Table.Head>
			<Table.Head colspan={2}>
				Faceting partitions the data into a grid of panels, one per distinct value, and draws the
				same chart in each. <a href="https://www.layerchart.com/docs/guides/facets"
					>See Layerchart docs</a
				>
			</Table.Head>
		</Table.Row>
	</Table.Header>
	<Table.Body class="[&_tr>:first-child]:whitespace-nowrap">
		<Table.Row>
			<Table.Cell rowspan={2} scope="rowgroup">Grid</Table.Cell>
			<Table.Cell>t (default)</Table.Cell>
			<Table.Cell>z (default)</Table.Cell>
			<Table.Cell>x (Opt in)</Table.Cell>
			<Table.Cell>y (Opt in)</Table.Cell>
		</Table.Row>
		<Table.Row>
			<Table.Cell>z (if domain has no <code>t</code> values)</Table.Cell>
			<Table.Cell />
			<Table.Cell />
			<Table.Cell />
		</Table.Row>
		<Table.Row>
			<Table.Cell>Point/PointSeries</Table.Cell>
			<Table.Cell>t (if present)</Table.Cell>
			<Table.Cell />
			<Table.Cell />
			<Table.Cell />
		</Table.Row>
		<Table.Row>
			<Table.Cell>MultiPoint/MultiPointSeries</Table.Cell>
			<Table.Cell>t or composite (if no t values)</Table.Cell>
			<Table.Cell>composite (opt in)</Table.Cell>
			<Table.Cell />
			<Table.Cell />
		</Table.Row>
		<Table.Row>
			<Table.Cell>[Multi]Polygon/[Multi]PolygonSeries</Table.Cell>
			<Table.Cell>t or composite (if no t values)</Table.Cell>
			<Table.Cell>composite (opt in)</Table.Cell>
			<Table.Cell />
			<Table.Cell />
		</Table.Row>
		<Table.Row>
			<Table.Cell>Section</Table.Cell>
			<Table.Cell>z</Table.Cell>
			<Table.Cell>composite (opt in)</Table.Cell>
			<Table.Cell />
			<Table.Cell />
		</Table.Row>
	</Table.Body>
</Table.Root>
