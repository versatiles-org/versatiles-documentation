/**
 * Checks the feature tilesets of a server against `compendium/specification_feature_tilesets.md`.
 *
 * The registry table on that page is the only list of names, so the page and this check can't disagree.
 * Only the TileJSONs are read, not the tiles. Not part of `npm run check`, which must not fail because of
 * what a server currently hosts.
 *
 *   npm run check:tilesets                           # tiles.versatiles.org
 *   npm run check:tilesets -- http://localhost:8080  # any other server
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { fileURLToPath } from 'url';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const SPEC = 'compendium/specification_feature_tilesets.md';
const HEADER = [
	'Feature',
	'Tileset',
	'Layer',
	'Required attributes',
	'Optional attributes',
	'Geometry',
	'`tile_schema`',
	'Status',
];

interface Feature {
	name: string;
	tileset: string;
	layer: string;
	attributes: [name: string, type: string][];
	schema: string;
	published: boolean;
}

interface VectorLayer {
	id: string;
	fields?: Record<string, string>;
	minzoom?: number;
	maxzoom?: number;
}

interface TileJSON {
	tile_type?: string;
	tile_schema?: string;
	type?: string;
	attribution?: string;
	vector_layers?: VectorLayer[];
}

function readRegistry(): Feature[] {
	const rows = readFileSync(resolve(ROOT, SPEC), 'utf8')
		.split('\n')
		.filter((line) => line.startsWith('|'))
		.map((line) =>
			line
				.split('|')
				.slice(1, -1)
				.map((cell) => cell.trim()),
		);
	const start = rows.findIndex((row) => row.join() === HEADER.join());
	if (start < 0)
		throw new Error(`${SPEC} has no registry table with the columns ${HEADER.join(', ')}`);

	const code = (cell: string): string => {
		const match = /^`([^`]+)`$/.exec(cell);
		if (!match) throw new Error(`${SPEC}: expected a name in backticks, got "${cell}"`);
		return match[1];
	};
	return rows
		.slice(start + 2)
		.filter((row) => row.length === HEADER.length)
		.map(([name, tileset, layer, attributes, , , schema, status]) => {
			if (status !== 'published' && status !== 'reserved')
				throw new Error(`${SPEC}: unknown status "${status}"`);
			return {
				name,
				tileset: code(tileset),
				layer: code(layer),
				attributes: attributes.split(',').map((attribute) => {
					const [id, type] = attribute.split(':').map((part) => part.trim());
					return [code(id), type];
				}),
				schema: code(schema),
				published: status === 'published',
			};
		});
}

/** What is wrong with the layer of a feature, in a separate or a merged tileset. */
function layerProblems(feature: Feature, layer: VectorLayer): string[] {
	const problems = feature.attributes
		.filter(([id, type]) => layer.fields?.[id] !== type)
		.map(
			([id, type]) =>
				`attribute "${id}" should be ${type}, is ${layer.fields?.[id] ?? 'missing'}`,
		);
	if (layer.minzoom === undefined || layer.maxzoom === undefined)
		problems.push('the layer has no zoom range');
	return problems;
}

function tilesetProblems(feature: Feature, tileJSON: TileJSON): string[] {
	const problems: string[] = [];
	if (tileJSON.tile_type !== 'vector')
		problems.push(`tile_type should be "vector", is "${tileJSON.tile_type}"`);
	if (tileJSON.tile_schema !== feature.schema) {
		problems.push(`tile_schema should be "${feature.schema}", is "${tileJSON.tile_schema}"`);
	}
	if (tileJSON.type !== 'overlay')
		problems.push(`type should be "overlay", is "${tileJSON.type}"`);
	if (!tileJSON.attribution) problems.push('attribution is missing');

	const layers = tileJSON.vector_layers ?? [];
	const layer = layers.find(({ id }) => id === feature.layer);
	if (layer) problems.push(...layerProblems(feature, layer));
	if (layers.length !== 1 || !layer) {
		problems.push(
			`the only layer should be "${feature.layer}", found: ${layers.map(({ id }) => `"${id}"`).join(', ')}`,
		);
	}
	return problems;
}

async function fetchJSON<T>(url: string): Promise<T> {
	const response = await fetch(url);
	if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${url}`);
	return (await response.json()) as T;
}

async function main(): Promise<void> {
	const base = (process.argv[2] ?? 'https://tiles.versatiles.org').replace(/\/$/, '');
	const features = readRegistry();
	const ids = await fetchJSON<string[]>(`${base}/tiles/index.json`);
	const tileJSONs = new Map(
		await Promise.all(
			ids.map(
				async (id) =>
					[id, await fetchJSON<TileJSON>(`${base}/tiles/${id}/tiles.json`)] as const,
			),
		),
	);

	let failed = false;
	const report = (title: string, problems: string[]): void => {
		console.log(`${problems.length === 0 ? '✓' : '✗'} ${title}`);
		for (const problem of problems) console.log(`    ${problem}`);
		failed ||= problems.length > 0;
	};

	console.log(`${base}\n\nSeparate tilesets`);
	for (const feature of features) {
		const tileJSON = tileJSONs.get(feature.tileset);
		if (tileJSON) report(feature.tileset, tilesetProblems(feature, tileJSON));
		else
			console.log(
				`- ${feature.tileset} is not on this server${feature.published ? '' : ' (reserved)'}`,
			);
	}

	console.log('\nMerged into Shortbread');
	for (const [id, { tile_schema, vector_layers }] of tileJSONs) {
		if (!tile_schema?.startsWith('shortbread')) continue;
		for (const feature of features) {
			const layer = vector_layers?.find((entry) => entry.id === feature.layer);
			if (layer) report(`${id}: ${feature.layer}`, layerProblems(feature, layer));
		}
	}
	if (failed) process.exitCode = 1;
}

main().catch((error: unknown) => {
	console.error(error instanceof Error ? error.message : error);
	process.exitCode = 1;
});
