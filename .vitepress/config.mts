import { existsSync } from 'fs';
import { resolve } from 'path';
import { defineConfig } from 'vitepress';
import GithubSlugger from 'github-slugger';
import taskLists from 'markdown-it-task-lists';
import { imageSizePlugin } from './image-size';

const SITE_URL = 'https://docs.versatiles.org';
const SITE_TITLE = 'VersaTiles';
const SITE_DESCRIPTION = 'A completely FLOSS map stack.';

const SOCIAL_IMAGE = {
	path: '/versatiles-social.png',
	type: 'image/png',
	alt: 'versatiles logo on a gradient background',
};

/** Absolute URL of a page, e.g. "compendium/index.md" -> ".../compendium/". */
function pageUrl(relativePath: string): string {
	const path = relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html');
	return `${SITE_URL}/${path}`;
}

export default defineConfig({
	title: SITE_TITLE,
	description: SITE_DESCRIPTION,
	vite: {
		build: {
			target: 'esnext',
		},
		optimizeDeps: {
			esbuildOptions: {
				target: 'esnext',
			},
		},
	},
	head: [
		['meta', { name: 'twitter:card', content: 'summary_large_image' }],
		[
			'link',
			{ rel: 'shortcut icon', sizes: '16x16 24x24 32x32 48x48 64x64', href: '/favicon.ico' },
		],
		['link', { rel: 'icon', type: 'image/png', href: '/versatiles.32.png', sizes: '32x32' }],
		['link', { rel: 'icon', type: 'image/png', href: '/versatiles.48.png', sizes: '48x48' }],
		['link', { rel: 'icon', type: 'image/png', href: '/versatiles.64.png', sizes: '64x64' }],
		['link', { rel: 'icon', type: 'image/png', href: '/versatiles.96.png', sizes: '96x96' }],
	],
	// Canonical URL and Open Graph tags are per page, so they can't live in
	// the static head above. X/Twitter reads these too; only twitter:card
	// has no Open Graph equivalent and is set site-wide.
	transformHead({ pageData }) {
		const url = pageUrl(pageData.relativePath);
		const title =
			pageData.title && pageData.title !== SITE_TITLE
				? `${pageData.title} | ${SITE_TITLE}`
				: SITE_TITLE;
		return [
			['link', { rel: 'canonical', href: url }],
			['meta', { property: 'og:type', content: 'website' }],
			['meta', { property: 'og:site_name', content: SITE_TITLE }],
			['meta', { property: 'og:url', content: url }],
			['meta', { property: 'og:title', content: title }],
			[
				'meta',
				{ property: 'og:description', content: pageData.description || SITE_DESCRIPTION },
			],
			['meta', { property: 'og:image', content: `${SITE_URL}${SOCIAL_IMAGE.path}` }],
			['meta', { property: 'og:image:type', content: SOCIAL_IMAGE.type }],
			['meta', { property: 'og:image:width', content: '1200' }],
			['meta', { property: 'og:image:height', content: '675' }],
			['meta', { property: 'og:image:alt', content: SOCIAL_IMAGE.alt }],
		];
	},
	ignoreDeadLinks: [
		/^https?:\/\/localhost/,
		(link: string) => {
			// Allow links without trailing slash that resolve to a directory with index.md
			return existsSync(resolve(link.replace(/^\.\//, ''), 'index.md'));
		},
	],
	/*
	 * The README is the home page's content, not a page of its own: index.md
	 * includes it. Building it as well would put a duplicate in the search
	 * index, and its badges belong on GitHub rather than on the site.
	 */
	srcExclude: ['README.md', 'DOCS-AUDIT.md', '**/*_PLAN.md'],
	// Without a sitemap, Google only finds pages by following links.
	sitemap: {
		hostname: SITE_URL,
	},
	lastUpdated: true,
	themeConfig: {
		search: {
			provider: 'local',
		},
		editLink: {
			pattern({ filePath, frontmatter }) {
				// frontmatter is untyped, so only trust editLink when it really is a path
				const path = typeof frontmatter.editLink === 'string' ? frontmatter.editLink : filePath;
				return `https://github.com/versatiles-org/versatiles-documentation/edit/main/${path}`;
			},
		},
		logo: '/versatiles.svg',
		logoLink: 'https://versatiles.org',
		nav: [
			{
				text: 'Basics',
				items: [
					{ text: 'VersaTiles', link: '/basics/versatiles' },
					{ text: 'Available Tilesets', link: '/basics/tilesets' },
					{ text: 'VersaTiles Server', link: '/basics/versatiles_server' },
					{ text: 'Frontend', link: '/basics/frontend' },
					{ text: 'Caching', link: '/basics/caching' },
					{ text: 'Web Maps', link: '/basics/web_maps' },
				],
			},
			{
				text: 'Guides',
				items: [
					{
						text: 'Getting Started',
						items: [
							{
								text: 'Use the Public Tile Server',
								link: '/guides/use_tiles_versatiles_org',
							},
							{
								text: 'Use the Public Geocoder',
								link: '/guides/use_geocode_versatiles_org',
							},
							{ text: 'Install VersaTiles', link: '/guides/install_versatiles' },
							{ text: 'Download Tiles', link: '/guides/download_tiles' },
						],
					},
					{
						text: 'Run Locally',
						items: [
							{ text: 'Local Server with Docker', link: '/guides/local_server_docker' },
							{ text: 'Local Server on macOS', link: '/guides/local_server_mac' },
							{ text: 'Local Server on Debian', link: '/guides/local_server_debian' },
						],
					},
					{
						text: 'Deploy to Production',
						items: [
							{ text: 'Deploy with Docker', link: '/guides/deploy_using_docker' },
							{ text: 'Deploy on Debian', link: '/guides/deploy_on_debian' },
							{ text: 'Deploy on Google Cloud', link: '/guides/deploy_in_google_cloud' },
							{ text: 'Deploy on Uberspace', link: '/guides/deploy_on_uberspace' },
						],
					},
					{
						text: 'Map Styles',
						items: [
							{
								text: 'Hillshading, Terrain and Contours',
								link: '/guides/hillshade_and_terrain',
							},
						],
					},
					{
						text: 'Tile Generation',
						items: [
							{
								text: 'Generate Tiles from OSM',
								link: '/guides/generate_tiles_from_osm',
							},
							{ text: 'Convert Tilesets', link: '/guides/converter' },
						],
					},
					{
						text: 'Print and Export',
						items: [{ text: 'Export a Map for Print', link: '/guides/export_map_for_print' }],
					},
					{
						text: 'Other Clients',
						items: [
							{ text: 'Use VersaTiles in QGIS', link: '/guides/use_versatiles_in_qgis' },
							{ text: 'VersaTiles on Mobile', link: '/guides/what_about_mobile' },
						],
					},
				],
			},
			{
				text: 'Compendium',
				items: [
					{
						text: 'Background',
						items: [
							{ text: 'Introduction', link: '/compendium/introduction' },
							{ text: 'Wider Perspective', link: '/compendium/wider_perspective' },
							{ text: 'Tools', link: '/compendium/tools' },
						],
					},
					{
						text: 'Specifications',
						items: [
							{
								text: 'Reference Model',
								link: '/compendium/specification_reference_model',
							},
							{ text: 'Container', link: '/compendium/specification_container' },
							{ text: 'Frontend', link: '/compendium/specification_frontend' },
							{
								text: 'TileJSON Extension',
								link: '/compendium/specification_extended_tilejson',
							},
							{
								text: 'Feature Tilesets',
								link: '/compendium/specification_feature_tilesets',
							},
							{
								text: 'Shortbread Extensions',
								link: '/compendium/specification_shortbread_extensions',
							},
							{
								text: 'Land Cover Tileset',
								link: '/compendium/specification_shortbread_landcover',
							},
						],
					},
				],
			},
			{ text: 'Showcases', link: 'https://versatiles.org/showcases/' },
		],
		socialLinks: [
			{
				ariaLabel: 'Documentation',
				link: 'https://docs.versatiles.org',
				icon: {
					svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="m12 3l8 6v12h-5v-7H9v7H4V9z"/></svg>',
				},
			},
			{
				ariaLabel: 'GitHub',
				link: 'https://github.com/versatiles-org',
				icon: {
					svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385c.6.113.82-.258.82-.577c0-.285-.01-1.04-.015-2.04c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729c1.205.084 1.838 1.236 1.838 1.236c1.07 1.835 2.809 1.305 3.495.998c.108-.776.417-1.305.76-1.605c-2.665-.3-5.466-1.332-5.466-5.93c0-1.31.465-2.38 1.235-3.22c-.135-.303-.54-1.523.105-3.176c0 0 1.005-.322 3.3 1.23c.96-.267 1.98-.399 3-.405c1.02.006 2.04.138 3 .405c2.28-1.552 3.285-1.23 3.285-1.23c.645 1.653.24 2.873.12 3.176c.765.84 1.23 1.91 1.23 3.22c0 4.61-2.805 5.625-5.475 5.92c.42.36.81 1.096.81 2.22c0 1.606-.015 2.896-.015 3.286c0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
				},
			},
			{
				ariaLabel: 'NPM',
				link: 'https://www.npmjs.com/org/versatiles',
				icon: {
					svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M1.763 0C.786 0 0 .786 0 1.763v20.474C0 23.214.786 24 1.763 24h20.474c.977 0 1.763-.786 1.763-1.763V1.763C24 .786 23.214 0 22.237 0zM5.13 5.323l13.837.019l-.009 13.836h-3.464l.01-10.382h-3.456L12.04 19.17H5.113z"/></svg>',
				},
			},
			{
				ariaLabel: 'Bluesky',
				link: 'https://bsky.app/profile/versatiles.bsky.social',
				icon: {
					svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M12 11.4963C11.8936 11.2963 7.45492 3 3.50417 3C1.33647 3 2.00456 8 2.50443 10.5C2.70653 11.5108 3.50417 14.5 8.003 14C8.003 14 4.00404 14.5 4.00404 17C4.00404 18.5 6.50339 21 8.50287 21C10.4606 21 11.9391 16.6859 12 16.5058C12.0609 16.6859 13.5394 21 15.4971 21C17.4966 21 19.996 18.5 19.996 17C19.996 14.5 15.997 14 15.997 14C20.4958 14.5 21.2935 11.5108 21.4956 10.5C21.9954 8 22.6635 3 20.4958 3C16.5451 3 12.1064 11.2963 12 11.4963Z"/></svg>',
				},
			},
			{
				ariaLabel: 'Mastodon',
				link: 'https://mastodon.social/@VersaTiles',
				icon: {
					svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M23.268 5.313c-.35-2.578-2.617-4.61-5.304-5.004C17.51.242 15.792 0 11.813 0h-.03c-3.98 0-4.835.242-5.288.309C3.882.692 1.496 2.518.917 5.127C.64 6.412.61 7.837.661 9.143c.074 1.874.088 3.745.26 5.611c.118 1.24.325 2.47.62 3.68c.55 2.237 2.777 4.098 4.96 4.857c2.336.792 4.849.923 7.256.38q.398-.092.786-.213c.585-.184 1.27-.39 1.774-.753a.06.06 0 0 0 .023-.043v-1.809a.05.05 0 0 0-.02-.041a.05.05 0 0 0-.046-.01a20.3 20.3 0 0 1-4.709.545c-2.73 0-3.463-1.284-3.674-1.818a5.6 5.6 0 0 1-.319-1.433a.053.053 0 0 1 .066-.054c1.517.363 3.072.546 4.632.546c.376 0 .75 0 1.125-.01c1.57-.044 3.224-.124 4.768-.422q.059-.011.11-.024c2.435-.464 4.753-1.92 4.989-5.604c.008-.145.03-1.52.03-1.67c.002-.512.167-3.63-.024-5.545m-3.748 9.195h-2.561V8.29c0-1.309-.55-1.976-1.67-1.976c-1.23 0-1.846.79-1.846 2.35v3.403h-2.546V8.663c0-1.56-.617-2.35-1.848-2.35c-1.112 0-1.668.668-1.67 1.977v6.218H4.822V8.102q0-1.965 1.011-3.12c.696-.77 1.608-1.164 2.74-1.164c1.311 0 2.302.5 2.962 1.498l.638 1.06l.638-1.06c.66-.999 1.65-1.498 2.96-1.498c1.13 0 2.043.395 2.74 1.164q1.012 1.155 1.012 3.12z"/></svg>',
				},
			},
			{
				ariaLabel: 'Matrix',
				link: 'https://matrix.to/#/#versatiles:matrix.org',
				icon: {
					svg: '<svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24"><path fill="currentColor" d="M.632.55v22.9H2.28V24H0V0h2.28v.55zm7.043 7.26v1.157h.033a3.3 3.3 0 0 1 1.117-1.024c.433-.245.936-.365 1.5-.365q.81.002 1.481.314c.448.208.785.582 1.02 1.108q.382-.562 1.034-.992q.651-.43 1.546-.43q.679 0 1.26.167c.388.11.716.286.993.53c.276.245.489.559.646.951q.229.587.23 1.417v5.728h-2.349V11.52q0-.43-.032-.812a1.8 1.8 0 0 0-.18-.66a1.1 1.1 0 0 0-.438-.448q-.292-.165-.785-.166q-.498 0-.803.189a1.4 1.4 0 0 0-.48.499a2 2 0 0 0-.231.696a6 6 0 0 0-.06.785v4.768h-2.35v-4.8q.002-.38-.018-.752a2.1 2.1 0 0 0-.143-.688a1.05 1.05 0 0 0-.415-.503c-.194-.125-.476-.19-.854-.19q-.168 0-.439.074c-.18.051-.36.143-.53.282a1.64 1.64 0 0 0-.439.595q-.18.39-.18 1.02v4.966H5.46V7.81zm15.693 15.64V.55H21.72V0H24v24h-2.28v-.55z"/></svg>',
				},
			},
		],
		footer: {
			message: 'Released under Unlicense',
		},
	},
	markdown: {
		anchor: {
			slugify: (str) => {
				const slugger = new GithubSlugger();
				return slugger.slug(str);
			},
		},
		config: (md) => {
			md.use(taskLists);
			md.use(imageSizePlugin);
		},
	},
});
