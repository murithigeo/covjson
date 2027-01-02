# CoverageJSON Suite

A modern and modular JavaScript library to process or visualize [CoverageJSON](https://docs.ogc.org/cs/21-069r2/21-069r2.html#_848e0786-20e2-4b65-a232-ebb02da2d387) documents on the web.

Improves on the
[covutils](https://github.com/Reading-eScience-Centre/covutils),[covjson-reader](https://github.com/Reading-eScience-Centre/covjson-reader)
and
[leaflet-coverage](https://github.com/Reading-eScience-Centre/leaflet-coverage)
projects by Reading eScience Center.

## Disclaimer

This project is still in Alpha. It

## API

This project is not a monorepo but exports are sub-path, thus importing what you
need from each module

| module          | description                                                                       | documentation                                |
| --------------- | --------------------------------------------------------------------------------- | -------------------------------------------- |
| core            | Scripts used by other modules within this project                                 | [ReadMe.md](./src/lib/core/README.md)        |
| plugin-maplibre | Plugin for [Maplibre GL](https://maplibre.org/)                                   | [ReadMe.md](./src/plugin-maplibre/README.md) |
| plugin-ui       | Framework agnostic web custom elements to visualize CoverageJSON data or metadata | [ReadMe.md](./src/lib/plugin-ui/ReadME.md)   |
