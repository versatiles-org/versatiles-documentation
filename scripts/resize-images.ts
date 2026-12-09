/**
 * Keeps the images in `assets/` no wider than the site can show them.
 *
 * The text column is at most 784 CSS pixels wide, so 1600 pixels are enough
 * for screens with twice the pixel density. Anything wider only makes the
 * page slower to load and the repository bigger. Images are scaled down in
 * place and keep their format and file name, so no page has to change.
 *
 *   npm run images:resize            # scale down every image that is too wide
 *   npm run images:resize -- --check # fail if any image is too wide
 */

import { readdirSync, readFileSync, writeFileSync } from 'fs';
import { extname, relative, resolve } from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const ROOT = resolve(fileURLToPath(import.meta.url), '../..');
const ASSETS = resolve(ROOT, 'assets');
const MAX_WIDTH = 1600;
const EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp']);

async function main(): Promise<void> {
	const check = process.argv.includes('--check');

	const files = readdirSync(ASSETS, { recursive: true, encoding: 'utf8' })
		.filter((name) => EXTENSIONS.has(extname(name).toLowerCase()))
		.map((name) => resolve(ASSETS, name))
		.sort();

	let tooWide = 0;
	for (const file of files) {
		const name = relative(ROOT, file);
		const input = readFileSync(file);
		const { width, format } = await sharp(input).metadata();
		if (width <= MAX_WIDTH) continue;

		tooWide++;
		if (check) {
			console.error(`${name} is ${width} pixels wide, more than ${MAX_WIDTH}`);
			continue;
		}

		const image = sharp(input).resize({ width: MAX_WIDTH });
		// Scaling adds in-between colors, so a lossless PNG can end up bigger than
		// the original. 256 colors look the same in map screenshots and keep it small.
		if (format === 'png') image.png({ palette: true, quality: 90, effort: 10 });
		else if (format === 'jpeg') image.jpeg({ quality: 85, mozjpeg: true });
		else if (format === 'webp') image.webp({ quality: 85 });
		else throw new Error(`${name} is ${format}, which its file name doesn't say`);

		const output = await image.toBuffer();
		writeFileSync(file, output);
		console.log(
			`${name}: ${width} → ${MAX_WIDTH} pixels wide, ${kb(input.length)} → ${kb(output.length)}`,
		);
	}

	if (check && tooWide > 0) {
		throw new Error(
			`${tooWide} image(s) too wide: run "npm run images:resize" to scale them down`,
		);
	}
	if (!check && tooWide === 0) {
		console.log(`all images are at most ${MAX_WIDTH} pixels wide`);
	}
}

function kb(bytes: number): string {
	return `${Math.round(bytes / 1024)} KB`;
}

main().catch((error: unknown) => {
	console.error(error instanceof Error ? error.message : error);
	process.exit(1);
});
