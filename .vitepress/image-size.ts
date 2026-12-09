import { readFileSync, statSync } from 'fs';
import { dirname, resolve } from 'path';
import { imageSize } from 'image-size';
import type { MarkdownRenderer } from 'vitepress';

/**
 * Gives every local image a `width` and `height` from the image file itself.
 *
 * Without them the browser doesn't know how tall an image is until it has
 * loaded, so a link to a heading such as `tilesets#landcover` lands too high:
 * the images above the heading load after the jump and push it down. With
 * both attributes, and the theme's `height: auto`, the browser reserves the
 * right space from the start, whatever the width of the text column.
 *
 * This covers Markdown images and `<img>` tags written as HTML. An image that
 * already has a `width` but no `height` gets the height that matches it.
 */
export function imageSizePlugin(md: MarkdownRenderer): void {
	md.core.ruler.push('image_size', (state) => {
		const env = state.env as { path?: string; realPath?: string };
		const page = env.realPath ?? env.path;
		if (!page) return;
		const folder = dirname(page);

		for (const block of state.tokens) {
			if (block.type === 'html_block') {
				block.content = sizeHtmlImages(block.content, folder);
			}
			for (const token of block.children ?? []) {
				if (token.type === 'html_inline') {
					token.content = sizeHtmlImages(token.content, folder);
				} else if (token.type === 'image') {
					const size = readSize(token.attrGet('src'), folder);
					if (size && token.attrGet('width') == null && token.attrGet('height') == null) {
						token.attrSet('width', String(size.width));
						token.attrSet('height', String(size.height));
					}
				}
			}
		}
	});
}

/** Adds the missing size attributes to each `<img>` tag in a piece of HTML. */
function sizeHtmlImages(html: string, folder: string): string {
	return html.replace(/<img\b[^>]*>/gi, (tag) => {
		if (/\sheight\s*=/i.test(tag)) return tag;
		const size = readSize(/\ssrc\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1] ?? null, folder);
		if (!size) return tag;

		let attrs = ` width="${size.width}" height="${size.height}"`;
		if (/\swidth\s*=/i.test(tag)) {
			// Only a width in pixels says how tall the image will be.
			const width = /\swidth\s*=\s*["']?(\d+)["']?(?=[\s/>])/i.exec(tag)?.[1];
			if (!width) return tag;
			attrs = ` height="${Math.round((Number(width) * size.height) / size.width)}"`;
		}
		return tag.replace(/\s*\/?>$/, (end) => attrs + end);
	});
}

type Size = { width: number; height: number };

/** Sizes by file and modification time, so the dev server sees a replaced image. */
const cache = new Map<string, Size | null>();

/** Reads the pixel size of a local image, or returns null for anything else. */
function readSize(src: string | null, folder: string): Size | null {
	// Only relative paths point to files in this repository.
	if (!src || /^([a-z][a-z0-9+.-]*:|\/\/|\/|#)/i.test(src)) return null;

	const file = resolve(folder, decodeURIComponent(src.replace(/[?#].*$/, '')));
	let key: string;
	try {
		key = `${file}:${statSync(file).mtimeMs}`;
	} catch {
		// A missing image is the build's problem to report, not ours.
		return null;
	}

	if (!cache.has(key)) {
		let size: Size | null = null;
		try {
			const { width, height } = imageSize(readFileSync(file));
			if (width > 0 && height > 0) size = { width, height };
		} catch {
			// Not an image format image-size knows: leave the tag as it is.
		}
		cache.set(key, size);
	}
	return cache.get(key) ?? null;
}
