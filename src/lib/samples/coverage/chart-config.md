## Grid

The default config is as follows:

- Does the domain have [multiple] `t` values? Then the x-axis will be the `t` axis
  - If the domain has the `z` axis, then `z` values become the `series` dimension. Basically, they are rendered as splines
- Else if domain has `z` axis and no `t` axis, then `z` becomes the x-axis

## Section

The `z` axis becomes the x-axis of the chart. The values of the `composite` axes become the `series` dimension

## Trajectory

The `composite` axis is exploded by an internal resolver and the exploded `t` values becomes the x-axis

## Point/PointSeries`

The `t` axis becomes the x-axis.

## Polygon/PolygonSeries/MultiPolygon/MultiPolygonSeries

The `t` axis becomes the x-axis if present. Strongly recommended to use the `formatters`.`polygonName` option to get a legible name for the polygon at a specified index
