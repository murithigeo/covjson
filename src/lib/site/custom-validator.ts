import type { Coverage, CoverageCollection, Domain, NdArray, Parameter } from 'coveragejson';
import jsonMap from 'json-source-map';
import * as monaco from 'monaco-editor';
import type { CoverageJSON } from 'coveragejson';
import { isNull } from '../core';
interface Problem {
	path: string;
	url?: { value: string; target: string };
	message: string;
	severity?: monaco.MarkerSeverity;
}

const escape = (key: string) => key.replace(/~/g, '~0').replace(/\//g, '~1');

function validateNdArray(doc: NdArray, options: Options = {}): Problem[] {
	const { path = '' } = options;
	const problems = Array<Problem>();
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
						url: {
							value: 'TileShape Shape',
							target:
								'https://docs.ogc.org/cs/21-069r2/21-069r2.html#_848e0786-20e2-4b65-a232-ebb02da2d387:~:text=A%20TileSet,tiled'
						}
					});
				});
		}
	}
	// TNA: Check nulls for non-tiled axes
	// Ndarr: Check for row-major order
	//
	return problems;
}
type Parameters = Record<string, Parameter>;
interface Options {
	path?: string;
}
function validateCoverage(
	doc: Coverage,
	opts: { parameters?: Parameters } & Options = { path: '' }
): Problem[] {
	const problems: Problem[] = [];
	const { parameters, path } = opts;
	const pIds = new Set([...Object.keys(parameters || {}), ...Object.keys(doc.parameters || {})]);
	for (const rangeId in doc.ranges) {
		const prefix = `${path}/ranges/${escape(rangeId)}`;
		const range = doc.ranges[rangeId];
		if (typeof range === 'object')
			problems.push(...validateNdArray(range, { ...opts, path: prefix }));
		if (!pIds.has(rangeId)) {
			problems.push({
				message: `Range '${rangeId}' has no associated parameter object`,
				path: prefix,
				severity: monaco.MarkerSeverity.Warning
			});
		}
	}

	return problems;
}

function validateCollection(doc: CoverageCollection): Problem[] {
	const { parameters } = doc;
	const problems = doc.coverages.flatMap((cov, i) =>
		validateCoverage(cov, { parameters, path: `/coverages/${i}` })
	);

	return problems;
}
function validateDomain(doc: Domain): Problem[] {
	return [];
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
	console.log(problems);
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
					code: url ? { ...url, target: monaco.Uri.parse(url.target) } : undefined
				};
			}
		);
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	} catch (_) {
		/* empty */
	}
	monaco.editor.setModelMarkers(model, 'custom', markers);
}
