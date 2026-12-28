import type { Coverage, CoverageCollection, Domain, NdArray, Parameter } from 'coveragejson';
import jsonMap from 'json-source-map';
import * as monaco from 'monaco-editor';
import type { CoverageJSON } from 'coveragejson';
import { isNull } from '../core';
import { isMonotonic } from './json/utils';

interface Problem {
	path: string;
	url?: string;
	message: string;
	severity?: monaco.MarkerSeverity;
}
interface Options {
	path?: string;
	problems?: Array<Problem>;
}

const escape = (key: string) => key.replace(/~/g, '~0').replace(/\//g, '~1');

function validateNdArray(doc: NdArray, options: Options = {}): Problem[] {
	const { path = '', problems = [] } = options;
	if (doc.type === 'TiledNdArray') {
		const { shape, tileSets } = doc;
		for (let i = 0; i < tileSets.length; i++) {
			const { tileShape } = tileSets[i];
			tileShape
				.map((num, i) => (isNull(num) || num <= shape[i] ? undefined : i))
				.filter((v) => typeof v === 'number')
				.forEach((idx) => {
					problems.push({
						message:
							'Element must be either null or an integer lower or equal than the corresponding element in "shape"',
						path: `${path}/tileSets/${i}/tileShape/${idx}`,
						severity: monaco.MarkerSeverity.Info,
						url: 'https://docs.ogc.org/cs/21-069r2/21-069r2.html#_848e0786-20e2-4b65-a232-ebb02da2d387:~:text=A%20TileSet,tiled'
					});
				});
		}
	}
	// TNA: Check nulls for non-tiled axes
	// Ndarr: Check for row-major order
	//
	return problems;
}

function validateCoverage(
	doc: Coverage,
	opts: { parameters?: Record<string, Parameter> } & Options = { path: '' }
): Problem[] {
	const { parameters, path, problems = [] } = opts;
	const pIds = new Set([...Object.keys(parameters || {}), ...Object.keys(doc.parameters || {})]);

	orphanedRangesAndParameters([...pIds], Object.keys(doc.ranges), {
		...opts,
		coverage: true,
		problems
	});

	for (const rangeId in doc.ranges) {
		const prefix = `${path}/ranges/${escape(rangeId)}`;
		const range = doc.ranges[rangeId];
		if (typeof range === 'object') validateNdArray(range, { ...opts, path: prefix, problems });
	}
	validateDomain(doc.domain, { ...opts, problems });
	return problems;
}

function orphanedRangesAndParameters(
	parameterIds: string[],
	rangeIds: string[],
	options: Options & { coverage?: boolean }
) {
	const { path, problems = [] } = options;
	parameterIds
		.filter((d) => !rangeIds.filter((id) => id === d).length)
		.map((id) => ({
			message: 'No ranges associated with this parameter',
			path: `${path}/parameters/${escape(id)}`,
			severity: monaco.MarkerSeverity.Info
		}))
		.forEach((prob) => problems.push(prob));
	rangeIds
		.filter((d) => !parameterIds.filter((key) => key === d).length)
		.forEach((key) => {
			problems.push({
				message: 'No parameters associated with this range',
				path: `${path}/ranges/${escape(key)}`,
				severity: monaco.MarkerSeverity.Info
			});
		});
	return problems;
}

function validateCollection(doc: CoverageCollection): Problem[] {
	const { parameters = {} } = doc;
	const problems = Array<Problem>();
	const rangeIds = Array<string>();
	const parameterIds = Array<string>();
	for (let i = 0; i < doc.coverages.length; i++) {
		const coverage = doc.coverages[i];
		problems.push(...validateCoverage(coverage, { path: `/coverages/${i}`, parameters }));
		rangeIds.push(...Object.keys(coverage.ranges));
		parameterIds.push(...Object.keys(coverage.parameters || {}));
	}
	orphanedRangesAndParameters(parameterIds, rangeIds, { problems });
	return problems;
}
function validateDomain(doc: Domain | string, options: Options = {}): Problem[] {
	if (typeof doc === 'string') return [];
	const { path = '', problems = [] } = options || {};
	function checkMonoticity(axisName: string, ...args: Parameters<typeof isMonotonic>) {
		if (!isMonotonic(...args)) {
			problems.push({
				message: 'List must be monotonic',
				url: 'https://docs.ogc.org/cs/21-069r2/21-069r2.html#_848e0786-20e2-4b65-a232-ebb02da2d387:~:text=case%2E-,If,decreasing',
				path: `${path}/domain/axes/${axisName}/values`
			});
		}
		return { checkMonoticity };
	}
	switch (doc.domainType) {
		case 'Grid':
			checkMonoticity('x', doc.axes.x)
				.checkMonoticity('y', doc.axes.y)
				.checkMonoticity('z', doc.axes.z)
				.checkMonoticity('t', doc.axes.t?.values);

			break;
		case 'Trajectory':
			checkMonoticity(
				'composite',
				doc.axes.composite.values.map(([t]) => t)
			);
			break;
		case 'Point':
		case 'PointSeries':
		case 'MultiPoint':
		case 'MultiPointSeries':
		case 'Polygon':
		case 'PolygonSeries':
		case 'MultiPolygon':
		case 'MultiPolygonSeries':
			checkMonoticity('t', doc.axes.t);
			break;
		case 'VerticalProfile':
			checkMonoticity('z', doc.axes.t);
			break;
		case 'Section':
			checkMonoticity('z', doc.axes.z).checkMonoticity(
				'composite',
				doc.axes.composite.values.map(([t]) => t)
			);
	}
	return problems;
}
const validators = {
	Coverage: validateCoverage,
	Domain: validateDomain,
	NdArray: validateNdArray,
	CoverageCollection: validateCollection,
	TiledNdArray: validateNdArray
} as const;
function check(node: CoverageJSON) {
	const problems = validators[node.type](node as never);
	// console.log(problems);
	return problems;
}

export function customValidator(editor: monaco.editor.IStandaloneCodeEditor) {
	const model = editor.getModel();
	if (!model) return;

	let markers: monaco.editor.IMarkerData[] = [];

	try {
		const { data, pointers } = jsonMap.parse(model.getValue());
		markers = check(data as CoverageJSON).map(
			({ path, message, severity = monaco.MarkerSeverity.Error, url }) => {
				const pointerPath = pointers[path];
				const { lineNumber: startLineNumber, column: startColumn } = model.getPositionAt(
					pointerPath.value.pos
				);
				const { lineNumber: endLineNumber, column: endColumn } = model.getPositionAt(
					pointerPath.valueEnd.pos
				);
				return {
					severity,
					message,
					startLineNumber,
					startColumn,
					endLineNumber,
					endColumn,
					code: url ? { value: 'Doc', target: monaco.Uri.parse(url) } : undefined
				};
			}
		);
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	} catch (_) {
		/* empty */
	}
	monaco.editor.setModelMarkers(model, 'custom', markers);
}
