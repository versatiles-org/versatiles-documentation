# VersaTiles Frontend Specification

Map servers like [Martin](https://github.com/maplibre/martin), [mbtileserver](https://github.com/consbio/mbtileserver), [t-rex](https://github.com/t-rex-tileserver/t-rex), [TileServer GL](https://github.com/maptiler/tileserver-gl) and others have different ways of organising their files and folders in the web frontend. The same assets can be served at different URLs depending on the server software.

This can be problematic and confusing. For example, it is unclear whether a `/fonts/` folder should contain web fonts (`*.woff`) or glyphs for Maplibre GL JS (`*.pbf`). Or if a `/styles/` folder should contain style sheets (`*.css`) or map style definitions (`style.json`).

Based on best practices, the VersaTiles Frontend Specification defines a recommended folder structure and file formats for serving static and dynamic files to avoid confusion and incompatibilities when developing a web frontend.

## Folder Structure

<pre>
├── 📂 <a href="#folder-assets">assets/</a>
│   ├── 📂 <a href="#folder-assetsglyphs">glyphs/</a>
│   │   ├── 📂 <a href="#folder-assetsglyphs">{font_id}/</a>
│   │   │   └── 📄 <a href="#folder-assetsglyphs">{start}-{end}.pbf</a>
│   │   ├── 📄 <a href="#file-assetsglyphsfont_familiesjson">font_families.json</a>
│   │   └── 📄 <a href="#file-assetsglyphsindexjson">index.json</a>
│   ├── 📂 lib/
│   │   ├── 📂 maplibre-gl/
│   │   │   ├── 📄 maplibre-gl.css
│   │   │   ├── 📄 maplibre-gl.js
│   │   │   └── ...
│   │   ├── 📂 versatiles-style/
│   │   │   └── 📄 versatiles-style.js
│   │   └── 📂 .../
│   ├── 📂 <a href="#folder-assetssprites">sprites/</a>
│   │   ├── 📄 <a href="#folder-assetssprites">{sprite_id}.json</a>
│   │   ├── 📄 <a href="#folder-assetssprites">{sprite_id}.png</a>
│   │   ├── 📄 <a href="#folder-assetssprites">{sprite_id}@2x.json</a>
│   │   ├── 📄 <a href="#folder-assetssprites">{sprite_id}@2x.png</a>
│   │   └── 📄 <a href="#file-assetsspritesindexjson">index.json</a>
│   ├── 📂 <a href="#folder-assetsstyles">styles/</a>
│   │   ├── 📂 <a href="#folder-assetsstyles">{style_id}/</a>
│   │   │   ├── 📄 <a href="#folder-assetsstyles">style.json</a>
│   │   │   ├── 📄 <a href="#folder-assetsstyles">{language}.json</a>
│   │   │   └── 📄 <a href="#folder-assetsstyles">{variant}.json</a>
│   │   └── 📄 <a href="#file-assetsstylesindexjson">index.json</a>
│   └── 📂 .../
├── 📂 <a href="#folder-tiles">tiles/</a>
│   ├── 📂 <a href="#files-tilestileset_idzxyext">{tileset_id}/</a>
│   │   ├── 📂 <a href="#files-tilestileset_idzxyext">{z}/</a>
│   │   │   └── 📂 <a href="#files-tilestileset_idzxyext">{x}/</a>
│   │   │       └── 📄 <a href="#files-tilestileset_idzxyext">{y}{.ext}</a>
│   │   └── 📄 <a href="#file-tilestileset_idtilesjson">tiles.json</a>
│   └── 📄 <a href="#file-tilesindexjson">index.json</a>
└── 📄 index.html
</pre>

## Folder: `/assets/`

The `/assets/` folder is used for static assets such as JavaScript libraries, CSS files, map styles, images, icons, fonts and other related resources.

### Folder: `/assets/glyphs/`

- All map glyphs should be stored in the `/assets/glyphs/` directory.
- Glyphs should be served as `/assets/glyphs/{font_id}/{start}-{end}.pbf`. For example: `/assets/glyphs/open_sans_bold_italic/768-1023.pbf`.
- Font IDs (`{font_id}`) should be OS/UNIX/URL safe, using only lower case letters, digits and underscores. For example, instead of naming a folder `Arial%20Unicode%20MS%20Regular`, it should be named `arial_unicode_ms_regular`.
- You should also include a list of all available fonts in the following files
  - [`/assets/glyphs/index.json`](#file-assetsglyphsindexjson)
  - [`/assets/glyphs/font_families.json`](#file-assetsglyphsfont_familiesjson)
- The MapLibre Style Spec has [more information about glyphs](https://maplibre.org/maplibre-style-spec/glyphs/).

### File: `/assets/glyphs/index.json`

The `/assets/glyphs/index.json` file should contain a JSON array listing all available `{font_id}`s. These `{font_id}`s correspond to the folder names within `/assets/glyphs/`, with each folder containing the glyphs for that typeface. This index file can be used by map design tools to get a list of all fonts.

**Example:**

```json
[
  "fira_sans_bold",
  "fira_sans_bold_italic",
  "fira_sans_condensed_bold",
  "fira_sans_condensed_bold_italic",
  "fira_sans_condensed_regular",
  "fira_sans_condensed_regular_italic",
  "fira_sans_regular",
  "fira_sans_regular_italic"
]
```

### File: `/assets/glyphs/font_families.json`

The `/assets/glyphs/font_families.json` file should contain a JSON array that defines all the font families along with their respective faces. This allows map design tools to know which faces are available for each font family.
The `id` of each `FontFace` object must match the corresponding `{font_id}` in `/assets/glyphs/`.

The optional `codeblocks` property records which characters a face actually contains, so a client can pick a face that covers a script without downloading any glyphs first. It is a comma-separated list of **16-codepoint blocks**, written in uppercase hexadecimal, where a block number is the codepoint shifted right by four bits:

| Block | Codepoints      |
| ----- | --------------- |
| `0`   | U+0000 – U+000F |
| `4`   | U+0040 – U+004F |
| `20A` | U+20A0 – U+20AF |

Consecutive blocks are merged into ranges, so `0-1,4,A` means U+0000–U+001F, U+0040–U+004F and U+00A0–U+00AF. A face with no glyphs has an empty string.

Note that the numbers are block indices, not codepoints. To test whether a face covers a character, shift its codepoint right by four and look for that value.

This lets a frontend decide **whether a font family can render a given language** before it requests a single glyph.

> [!NOTE]
> The structure of `font_families.json` is based on the concepts of [Font Families and Faces in CSS 4](https://www.w3.org/TR/css-fonts-4/#font-families).
> The `style`, `weight` and `width` properties and their values are based on the CSS 4 [`font-style`](https://www.w3.org/TR/css-fonts-4/#font-style-prop), [`font-weight`](https://www.w3.org/TR/css-fonts-4/#font-weight-numeric-values) and [`font-width`](https://www.w3.org/TR/css-fonts-4/#font-width-prop) properties.

The TypeScript definition for this JSON is as follows:

```typescript
type FontFamilies = FontFamily[];

interface FontFamily {
  name: string;
  faces: FontFace[];
}

interface FontFace {
  id: string;
  style: 'normal' | 'italic' | 'oblique';
  weight: 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900;
  width:
    | 'ultra-condensed'
    | 'extra-condensed'
    | 'condensed'
    | 'semi-condensed'
    | 'normal'
    | 'semi-expanded'
    | 'expanded'
    | 'extra-expanded'
    | 'ultra-expanded';
  codeblocks?: string;
}
```

**Example** (`codeblocks` omitted for brevity):

```json
[
  {
    "name": "Fira Sans",
    "faces": [
      { "id": "fira_sans_regular", "style": "normal", "weight": 400, "width": "normal" },
      { "id": "fira_sans_regular_italic", "style": "italic", "weight": 400, "width": "normal" },
      { "id": "fira_sans_bold", "style": "normal", "weight": 700, "width": "normal" },
      { "id": "fira_sans_bold_italic", "style": "italic", "weight": 700, "width": "normal" },
      {
        "id": "fira_sans_condensed_regular",
        "style": "normal",
        "weight": 400,
        "width": "condensed"
      },
      {
        "id": "fira_sans_condensed_regular_italic",
        "style": "italic",
        "weight": 400,
        "width": "condensed"
      },
      { "id": "fira_sans_condensed_bold", "style": "normal", "weight": 700, "width": "condensed" },
      {
        "id": "fira_sans_condensed_bold_italic",
        "style": "italic",
        "weight": 700,
        "width": "condensed"
      }
    ]
  }
]
```

Based on this example, the following glyphs must be present:

```shell
/assets/glyphs/fira_sans_bold/{range}.pbf
/assets/glyphs/fira_sans_bold_italic/{range}.pbf
/assets/glyphs/fira_sans_condensed_bold/{range}.pbf
/assets/glyphs/fira_sans_condensed_bold_italic/{range}.pbf
/assets/glyphs/fira_sans_condensed_regular/{range}.pbf
/assets/glyphs/fira_sans_condensed_regular_italic/{range}.pbf
/assets/glyphs/fira_sans_regular/{range}.pbf
/assets/glyphs/fira_sans_regular_italic/{range}.pbf
```

### Folder: `/assets/sprites/`

- All map sprites that are used by multiple map styles should be stored in the `/assets/sprites/` directory.
- Each sprite consists of an image, served as `/assets/sprites/{sprite_id}.png`, and its metadata, served as `/assets/sprites/{sprite_id}.json`. The metadata is defined in JSON format according to the [sprite source specification](https://maplibre.org/maplibre-style-spec/sprite/#sprite-source-format).
- For high-resolution displays, both files should also be available in double resolution, as `/assets/sprites/{sprite_id}@2x.png` and `/assets/sprites/{sprite_id}@2x.json`.
- A map style refers to a sprite by its URL without the file extension, for example `/assets/sprites/base`. MapLibre adds `@2x` and the extension.
- Sprite IDs (`{sprite_id}`) should be OS/UNIX/URL safe, using only lower case letters, numbers and underscores.
- You should also provide a list of all available sprites in the [`/assets/sprites/index.json`](#file-assetsspritesindexjson) file.
- See the [MapLibre Style Spec](https://maplibre.org/maplibre-style-spec/sprite/) for more detailed information on sprites.

### File: `/assets/sprites/index.json`

This file should contain a JSON array listing all available `{sprite_id}`s. These `{sprite_id}`s correspond to the file names within `/assets/sprites/`. This index file can be used by map design tools to get a list of all sprites.

**Example:**

```json
["base", "extras", "icons"]
```

### Folder: `/assets/styles/`

- All prepared map styles should be stored in the `/assets/styles/` directory.
- Each style should be in its own subdirectory: `/assets/styles/{style_id}/`.
- The styles are defined in JSON format according to the [MapLibre style specification](https://maplibre.org/maplibre-style-spec/) and should be served as `/assets/styles/{style_id}/style.json`.
- `style.json` is the complete map, with labels in local names. It must exist for every style.
- The same style with labels in one language should be served as `/assets/styles/{style_id}/{language}.json`, for example `de.json`. `{language}` is the language code used in the map tiles, such as `de` or `zh-Hant`.
- Other variants of the style can also be saved in the folder as `/assets/styles/{style_id}/{variant}.json`, for example `nolabel.json` for a map without labels.
- Style IDs (`{style_id}`) should be OS/UNIX/URL safe, using only lower case letters, numbers, underscores and hyphens.
- You should also provide a list of all available styles in the [`/assets/styles/index.json`](#file-assetsstylesindexjson) file.

### File: `/assets/styles/index.json`

This file should contain a JSON array listing all available styles, with their languages and other variants. Apps can use it to offer a choice of styles and languages.

The TypeScript definition for this JSON is as follows:

```typescript
type Styles = Style[];

interface Style {
  id: string; // /assets/styles/{id}/style.json
  languages?: string[]; // /assets/styles/{id}/{language}.json
  variants?: string[]; // /assets/styles/{id}/{variant}.json
}
```

- `style.json` always exists, so it is not listed.
- `variants` lists every variant that is not a language.
- Every file named in the list must exist. Further styles and files may exist without being listed, for example old names that should keep working.
- Clients must ignore properties they do not know, so that more can be added later.

**Example:**

```json
[
  { "id": "colorful", "languages": ["de", "en"], "variants": ["nolabel"] },
  { "id": "satellite", "languages": ["de", "en"], "variants": ["nolabel", "nooverlay"] }
]
```

Based on this example, the following files must be present:

```shell
/assets/styles/colorful/style.json
/assets/styles/colorful/de.json
/assets/styles/colorful/en.json
/assets/styles/colorful/nolabel.json
/assets/styles/satellite/style.json
/assets/styles/satellite/de.json
/assets/styles/satellite/en.json
/assets/styles/satellite/nolabel.json
/assets/styles/satellite/nooverlay.json
```

## Folder: `/tiles/`

The `/tiles/` folder is used to provide map tiles and associated metadata. All files are generated by the map server.

### Files: `/tiles/{tileset_id}/{z}/{x}/{y}{.ext}`

- `/tiles/{tileset_id}/`: Each tile set is stored in its own subdirectory identified by `{tileset_id}`.
- `/tiles/{tileset_id}/{z}/{x}/{y}`: The tiles themselves are stored in directories based on zoom level (`{z}`) and within that further divided by x (column) and y (row) coordinates (`{x}`, `{y}`).
- File extensions `{.ext}` are optional. If set, they should reflect the correct data type of the map tiles, such as `.png`, `.jpeg` or `.pbf`.

For a tile set with the ID `city_map`, the folder structure for a tile at zoom level 10, coordinates (x: 512, y: 384) would be `/tiles/city_map/10/512/384`

### File: `/tiles/{tileset_id}/tiles.json`

The `tiles.json` describes the metadata of the map tiles and follows the official [TileJSON specification](https://github.com/mapbox/tilejson-spec). However, due to limitations imposed by Mapbox, we recommend using our [Extended TileJSON 3.0 specification](./specification_extended_tilejson.md) instead, as this allows you to specify relative paths to be resolved in the frontend.

### File: `/tiles/index.json`

This file contains an array of all available `{tileset_id}`. For each `{tileset_id}` there must be `/tiles/{tileset_id}/tiles.json`. This index file can be used by map design tools to get a list of all available tile sets.

**Example:**

```json
["bathymetry-vector", "elevation-raster", "hillshade-vector", "osm-vector", "satellite-raster"]
```
