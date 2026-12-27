# Tilesets

We prepare and publish a number of ready-to-use tilesets. There are two ways to use them:

- **Download** the [`.versatiles` container](https://github.com/versatiles-org/versatiles-spec/blob/main/v02/readme.md) from [download.versatiles.org](https://download.versatiles.org/) and [serve it yourself](versatiles_server.md).
- **Use our hosted tiles** at `https://tiles.versatiles.org/tiles/<tileset>/{z}/{x}/{y}` — our demo server, open to everyone but without uptime guarantees. See [Use tiles.versatiles.org](../guides/use_tiles_versatiles_org.md).

| Tileset                                        | Type   | Zoom                           | Download | Maturity | Hosted as           |
| ---------------------------------------------- | ------ | ------------------------------ | -------- | -------- | ------------------- |
| [OSM Shortbread](#osm-shortbread-vector-tiles) | vector | 0–14                           | 67 GB    | stable   | `osm-vector`        |
| [Hillshade](#hillshade)                        | vector | 0–12                           | 113 GB   | alpha    | `hillshade-vector`  |
| [Hillshade raster](#hillshade-raster)          | raster | 0–12                           | 288 GB   | alpha    | `hillshade-raster`  |
| [Contour lines](#contour-lines)                | vector | 4–13                           | 26 GB    | alpha    | `contour-vector`    |
| [Landcover](#landcover)                        | vector | 0–10                           | 4.4 GB   | beta     | `landcover-vector`  |
| [Bathymetry](#bathymetry)                      | vector | 0–10                           | 0.7 GB   | alpha    | `bathymetry-vector` |
| [Elevation](#elevation)                        | raster | 0–12                           | 356 GB   | beta     | `elevation-raster`  |
| [Satellite](#satellite)                        | raster | 0–12 globally, more regionally | 1.7 TB   | alpha    | `satellite-raster`  |

File sizes are approximate and grow over time — [download.versatiles.org](https://download.versatiles.org/) is the authoritative source.

The download file of each tileset has the same name as the hosted tileset: `https://download.versatiles.org/<tileset>/<tileset>.versatiles`.

> [!NOTE]
> The tilesets were renamed in November 2026, so that each name says what it contains and in which format. Before, they were `osm`, `hillshade-vectors`, `landcover-vectors`, `bathymetry-vectors`, `elevation` and `satellite`. The old names still work as aliases on tiles.versatiles.org and as redirects on download.versatiles.org, but new code should use the new ones. [@versatiles/style](https://github.com/versatiles-org/versatiles-style) v9 and newer use the new names.

All vector tilesets are published as Mapbox Vector Tiles (MVT, called `pbf` in older tools and in TileJSON's `format` field). To get [MapLibre Tiles (MLT)](https://maplibre.org/maplibre-tile-spec/) instead, re-encode a downloaded container with [`versatiles convert --tile-format mlt`](../guides/converter.md#key-options) and set `"encoding": "mlt"` on the vector source in your MapLibre style.

## Getting the containers

Beyond the plain download links below, the download server also offers:

- **Dated snapshots** of the OSM tilesets (e.g. `osm-vector.20260608.versatiles`) next to the always-current `osm-vector.versatiles`, plus an RSS feed per tileset (`<tileset>/feed.xml`) so you can watch for new builds.
- **Format conversion and bounding-box extracts** on the fly: pick `.versatiles`, `.pmtiles`, `.mbtiles` or `.tar` and an area, and the site generates the matching `versatiles convert` or `curl` command for you. A regional extract is usually a few hundred megabytes instead of tens of gigabytes.
- A **URL list** (`<tileset>/urllist.tsv`) per tileset for scripted downloads.

## OSM Shortbread Vector Tiles

![Example of OSM Shortbread](../assets/example-osm-shortbread.png)

A set of general purpose vector tiles based on [OpenStreetMap](https://www.openstreetmap.org/) data using the [Shortbread schema](https://shortbread-tiles.org/schema/1.1/), covering the whole planet from zoom level 0 to 14.

- [Download `osm-vector.versatiles`](https://download.versatiles.org/osm-vector/osm-vector.versatiles) (67 GB)
- [How to generate tiles](../guides/generate_tiles_from_osm.md)

### Style

There are [several ready-made Public Domain styles](https://github.com/versatiles-org/versatiles-style) available.

### Licence & Attribution

- OpenStreetMap data is licensed under [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/) and requires attribution to [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- The Shortbread schema [is licensed](https://shortbread-tiles.org/copyright/) under [CC-0](https://shortbread-tiles.org/copyright/CC0-1.0-LICENSE.txt) and does not require additional attribution.

## Hillshade

![Example of Hillshade](../assets/example-hillshade.png)

A set of general purpose vector tiles for simulating a shaded relief. Based on [Mapzen Jörð Terrain Tiles](https://github.com/tilezen/joerd), inspired by [Datawrapper](https://www.datawrapper.de/blog/shaded-relief-with-gdal-python).

- [Download `hillshade-vector.versatiles`](https://download.versatiles.org/hillshade-vector/hillshade-vector.versatiles) (113 GB, alpha)

> [!TIP]
> Hillshading as vector polygons is cheap to render and works in any MapLibre style, but the container is large and the result is coarse above zoom level 12. If you can afford a `raster-dem` source and the larger download, [Elevation](#elevation) gives you MapLibre's own hillshading _and_ 3D terrain from a single tileset, at any zoom level up to 12.

### Style

There is one layer called `hillshade` with a property `shade`:

- `light` Light Shades
- `dark` Dark Shades

The names follow the [feature tileset specification](../compendium/specification_feature_tilesets.md).

> [!WARNING]
> The layer was called `hillshade-vectors` until December 2026. Styles that still use `"source-layer": "hillshade-vectors"` show no hillshade and must be changed to `"source-layer": "hillshade"`. Containers downloaded before the change keep the old name.

#### Example

```js
{
  // ...
  "sources": {
    "versatiles-hillshade": {
      "tilejson": "3.0.0",
      "name": "VersaTiles Hillshade Vectors",
      "description": "VersaTiles Hillshade Vectors based on Mapzen Jörð Terrain Tiles",
      "attribution": "<a href=\"https://github.com/tilezen/joerd/blob/master/docs/attribution.md\">Mapzen Terrain Tiles, DEM Sources</a>",
      "tiles": ["https://tiles.versatiles.org/tiles/hillshade-vector/{z}/{x}/{y}"],
      "type": "vector",
      "scheme": "xyz",
      "format": "pbf",
      "bounds": [ -180, -85.0511287798066, 180, 85.0511287798066 ],
      "minzoom": 0,
      "maxzoom": 12,
      "vector_layers":[{ "id": "hillshade", "fields": { "shade": "String" }, "minzoom": 0 ,"maxzoom": 12 }]
    }
  },
  "layers": [
    {
      "id": "hillshade-light",
      "type": "fill",
      "source-layer": "hillshade",
      "source": "versatiles-hillshade",
      "filter": [ "all", ["==", "shade", "light"] ],
      "paint": {
        "fill-color": "#ffffff",
        "fill-opacity": { "stops": [[0, 0], [4, 0.2]] },
        "fill-antialias": true,
        "fill-outline-color": "#ffffff00"
      }
    },
    {
      "id": "hillshade-dark",
      "type": "fill",
      "source-layer": "hillshade",
      "source": "versatiles-hillshade",
      "filter": [ "all", ["==", "shade", "dark"] ],
      "paint": {
        "fill-color": "#000000",
        "fill-opacity": { "stops": [[0, 0], [4, 0.05]] },
        "fill-antialias": true,
        "fill-outline-color": "#00000000"
      }
    }
  ]
}
```

### Licence & Attribution

- [Mapzen Jörð Terrain Tiles](https://github.com/tilezen/joerd) ([Access via AWS](https://registry.opendata.aws/terrain-tiles/)) uses variously licensed sources with [attribution requirements](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)
- The VersaTiles Hillshade Vectors tileset is licensed [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/) carrying forward these attribution requirements

## Hillshade raster

A shaded relief as semi-transparent images, computed in advance for the whole planet from the same [Mapterhorn](https://mapterhorn.com) elevation data as [Elevation](#elevation). Shadows are black and highlights are white, with their strength in the alpha channel, so it can be laid over any basemap.

- [Download `hillshade-raster.versatiles`](https://download.versatiles.org/hillshade-raster/hillshade-raster.versatiles) (288 GB, alpha)
- [Repository](https://github.com/versatiles-org/elevation)

> [!TIP]
> Use this tileset for a fixed relief overlay: it is an ordinary `raster` layer, so the browser doesn't have to compute anything. If you want to choose the light direction and colours in the style, or need 3D terrain, use [Elevation](#elevation) instead.

### Format

512 × 512 pixel AVIF tiles with transparency, zoom levels 0 to 12.

### Style

Insert the layer below roads and labels, and set its strength with `raster-opacity`:

```js
{
  // ...
  "sources": {
    "versatiles-hillshade-raster": {
      "type": "raster",
      "tiles": ["https://tiles.versatiles.org/tiles/hillshade-raster/{z}/{x}/{y}"],
      "tileSize": 512,
      "minzoom": 0,
      "maxzoom": 12,
      "attribution": "<a href=\"https://versatiles.org/sources/\">VersaTiles sources</a>"
    }
  },
  "layers": [
    {
      "id": "hillshade-raster",
      "type": "raster",
      "source": "versatiles-hillshade-raster",
      "paint": { "raster-opacity": 0.5 }
    }
  ]
}
```

### Licence & Attribution

- Attribution: [VersaTiles sources](https://versatiles.org/sources/)
- See the [repository](https://github.com/versatiles-org/elevation) for how the tileset is made.

## Contour lines

![Example of Contour lines](../assets/example-contours.png)

Contour lines with their heights, as vector tiles for the whole planet. They are computed from the same [Mapterhorn](https://mapterhorn.com) elevation data as [Elevation](#elevation).

- [Download `contour-vector.versatiles`](https://download.versatiles.org/contour-vector/contour-vector.versatiles) (26 GB, alpha)
- [Repository](https://github.com/versatiles-org/elevation)
- [How to add contour lines to a map, and how to make your own](../guides/hillshade_and_terrain.md#contour-lines)

### Style

There is one layer called `contours` with two numeric properties:

- `ele`: the height of the line in metres
- `level`: `1` for major lines, `0` for the minor ones between them

The names follow the [feature tileset specification](../compendium/specification_feature_tilesets.md). The heights at which lines are drawn depend on the zoom level:

| Zoom  | A line every | Major line every |
| ----- | ------------ | ---------------- |
| 4–8   | 1000 m       | 1000 m           |
| 9     | 500 m        | 1000 m           |
| 10–11 | 200 m        | 1000 m           |
| 12    | 100 m        | 500 m            |
| 13    | 50 m         | 250 m            |

Above zoom level 13, MapLibre enlarges the tiles of zoom level 13. There is no line at 0 m, because it would follow every dike near sea level rather than the coast.

#### Example

```js
{
  // ...
  "sources": {
    "versatiles-contours": {
      "type": "vector",
      "tiles": ["https://tiles.versatiles.org/tiles/contour-vector/{z}/{x}/{y}"],
      "minzoom": 4,
      "maxzoom": 13,
      "attribution": "<a href=\"https://mapterhorn.com/attribution\">© Mapterhorn</a>"
    }
  },
  "layers": [
    {
      "id": "contour-lines",
      "type": "line",
      "source": "versatiles-contours",
      "source-layer": "contours",
      "paint": {
        "line-color": "#7a4b20",
        "line-opacity": ["case", [">=", ["get", "level"], 1], 0.6, 0.35],
        "line-width": ["case", [">=", ["get", "level"], 1], 1.1, 0.6]
      }
    },
    {
      "id": "contour-labels",
      "type": "symbol",
      "source": "versatiles-contours",
      "source-layer": "contours",
      "filter": [">=", ["get", "level"], 1],
      "layout": {
        "symbol-placement": "line",
        "symbol-spacing": ["step", ["zoom"], 100, 13, 250],
        "text-field": ["concat", ["to-string", ["get", "ele"]], " m"],
        "text-font": ["noto_sans_regular"],
        "text-max-angle": 70,
        "text-padding": 20,
        "text-pitch-alignment": "viewport",
        "text-size": 11
      },
      "paint": {
        "text-color": "#7a4b20",
        "text-halo-color": "#ffffff",
        "text-halo-width": 1.5
      }
    }
  ]
}
```

### Licence & Attribution

- Attribution: [© Mapterhorn](https://mapterhorn.com/attribution)
- See the [repository](https://github.com/versatiles-org/elevation) for how the tileset is made.

## Landcover

![Example of Landcover](../assets/example-landcover.png)

A set of vector tiles that combines [ESA WorldCover](https://esa-worldcover.org/en/data-access) satellite data with OpenStreetMap's land use. Shortbread's `land` and `water_polygons` layers are derived purely from OpenStreetMap, so they are sparse and only start at higher zoom levels — a world map at zoom 0–6 shows almost no land cover, and land that OSM doesn't map stays empty at every zoom. This tileset fills those gaps with a complete, generalized classification, drawn under OSM.

- [Download `landcover-vector.versatiles`](https://download.versatiles.org/landcover-vector/landcover-vector.versatiles) (4.4 GB, beta)
- [Repository](https://github.com/versatiles-org/landcover-vectors)

### Style

> [!IMPORTANT]
> This tileset has one layer of its own, `landcover`, with one attribute, `kind`, up to zoom 10. The kinds are Shortbread's: `forest`, `farmland`, `residential`, `bare_rock`, `heath`, `scrub`, `grassland`, `marsh`, `swamp`, `glacier` and `water`. It isn't merged into the OSM tiles: a style draws it as a second source, right above the background and under everything from OSM. OSM paints over it wherever it has data.

In [@versatiles/style](https://github.com/versatiles-org/versatiles-style) v8, one option does that:

```js
import { osm } from '@versatiles/style';

const style = osm({ theme: 'colorful', features: { landcover: true } });
```

This adds the source and its fills, in every theme. The stock OSM layers don't change. The source defaults to the hosted `landcover-vector` tileset; if you serve it yourself, set `urls.landcover`. The option is off by default, but the prebuilt OSM styles on `tiles.versatiles.org` turn it on from v8.1 on. Before v8, the option expected a merged tileset and added no source.

The full ESA WorldCover → `kind` mapping, how to draw it in a style of your own and the reasoning behind the lossy generalizations are documented in [Land Cover Tileset](../compendium/specification_shortbread_landcover.md).

### Licence & Attribution

- OpenStreetMap's land use is burned into the land cover, so the VersaTiles Landcover Vectors tileset is licensed under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/) and requires attribution to [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- It contains [ESA WorldCover](https://esa-worldcover.org/en/data-access) data, licensed [CC BY 4.0](http://creativecommons.org/licenses/by/4.0/)
- Attribution: `© OpenStreetMap contributors`, `© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium`

## Bathymetry

![Example of Bathymetry](../assets/example-bathymetry.png)

A set of vector tiles based on [Bathymetry Shapefiles from OpenDEM](https://www.opendem.info/download_bathymetry.html).

- [Download `bathymetry-vector.versatiles`](https://download.versatiles.org/bathymetry-vector/bathymetry-vector.versatiles) (0.6 GB, alpha)
- [Repository](https://github.com/versatiles-org/opendem-gebco-bathymetry)

### Style

There is one layer called `bathymetry` with a numeric property `min_depth`. It is the shallow edge of a depth range, in **positive metres below sea level**. The deep edge is the next value in this list:

25, 50, 100, 200, 500, 1000, 1500, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000

For example, `min_depth: 3000` covers depths from 3000 to 4000 m. All zoom levels use the same ranges, so the colour of a place doesn't change when zooming. There are no polygons for depths of less than 25 m.

> [!NOTE]
> Until December 2026 the property was called `mindepth`, had negative values, and used different ranges depending on the zoom level. Styles that use it have to be changed to `min_depth` and the values above.

#### Example

```js
{
  // ...
  "sources": {
    "bathymetry-gebco-opendem": {
      "tilejson": "3.0.0",
      "name": "OpenDEM GEBCO Bathymetry",
      "description": "Bathymetry depth vector layers, created by OpenDEM <https://opendem.info/> using Data from GEBCO 2021 Grid <https://www.gebco.net/data_and_products/gridded_bathymetry_data/> and Natural Earth <https://www.naturalearthdata.com/>",
      "attribution": "Derived product from the <a href=\"https://www.gebco.net/data_and_products/historical_data_sets/#gebco_2021\">GEBCO 2021 Grid</a>, made with <a href=\"https://www.naturalearthdata.com/\">NaturalEarth</a> by <a href=\"https://opendem.info\">OpenDEM</a>",
      "tiles": ["https://tiles.versatiles.org/tiles/bathymetry-vector/{z}/{x}/{y}"],
      "type": "vector",
      "scheme": "xyz",
      "format": "pbf",
      "bounds": [ -180, -81.23926, 180, 85.051129 ],
      "minzoom": 0,
      "maxzoom": 10,
      "vector_layers":[{ "id": "bathymetry", "fields": { "min_depth": "Number" }, "minzoom": 0 ,"maxzoom": 10 }]
    }
  },
  "layers": [
    {
      "id": "bathymetry-gebco-opendem",
      "type": "fill",
      "source": "bathymetry-gebco-opendem",
      "source-layer": "bathymetry",
      "layout": {
        "visibility": "visible"
      },
      "paint": {
        "fill-opacity": 1,
        "fill-antialias": false,
        "fill-color": ["step", ["get", "min_depth"],
          "#0097d6",
          25, "#0084bd",
          50, "#0181ba",
          100, "#017fb6",
          200, "#027cb3",
          500, "#0276ac",
          1000, "#0371a5",
          1500, "#036c9e",
          2000, "#036797",
          3000, "#036191",
          4000, "#035c8a",
          5000, "#025783",
          6000, "#02527d",
          7000, "#014d76",
          8000, "#014870",
          9000, "#004369"
        ]
      }
    }
  ]
}
```

### Licence & Attribution

- The GEBCO Grid is placed in the public domain and may be used free of charge. Use of the GEBCO Grid indicates that the user accepts the [conditions of use and disclaimer information](https://www.gebco.net/data-products/gridded-bathymetry-data/gebco-2021#section8).
- Attribution: Derived product from the [GEBCO 2021 Grid](https://www.gebco.net/data_and_products/historical_data_sets/#gebco_2021), made with [NaturalEarth](https://www.naturalearthdata.com/) by [OpenDEM](https://opendem.info)

## Elevation

![Example of Elevation](../assets/example-elevation.jpg)

Global elevation data encoded as raster tiles in [Terrarium format](https://github.com/tilezen/joerd/blob/master/docs/formats.md#terrarium). The underlying DEM data is sourced from [mapterhorn.com](https://mapterhorn.com). To reduce file size by roughly 40 %, the elevation values are quantised before encoding — the resulting precision loss is visually unnoticeable for hillshading and 3D terrain.

- [Download `elevation-raster.versatiles`](https://download.versatiles.org/elevation-raster/elevation-raster.versatiles) (356 GB, beta)
- [Repository](https://github.com/versatiles-org/elevation)

### Format

512 × 512 pixel WebP tiles, zoom levels 0 to 12. Each pixel encodes the elevation in metres as:

```
elevation (m) = (red × 256 + green + blue / 256) − 32768
```

### Style

Use it as a `raster-dem` source in MapLibre for hillshading or 3D terrain:

```js
{
  // ...
  "sources": {
    "versatiles-elevation": {
      "type": "raster-dem",
      "tiles": ["https://tiles.versatiles.org/tiles/elevation-raster/{z}/{x}/{y}"],
      "tileSize": 512,
      "minzoom": 0,
      "maxzoom": 12,
      "encoding": "terrarium",
      "attribution": "<a href=\"https://mapterhorn.com/attribution\">© Mapterhorn</a>"
    }
  },
  "terrain": { "source": "versatiles-elevation", "exaggeration": 1.5 },
  "layers": [
    {
      "id": "hillshade",
      "type": "hillshade",
      "source": "versatiles-elevation",
      "paint": { "hillshade-exaggeration": 0.5 }
    }
  ]
}
```

### Licence & Attribution

- Attribution: [© Mapterhorn](https://mapterhorn.com/attribution)
- See the [repository](https://github.com/versatiles-org/elevation) for the full list of data sources and their attribution requirements.

## Satellite

Satellite and orthophoto imagery from open data sources, available as 512 × 512 pixel WebP raster tiles.

- [Download `satellite-raster.versatiles`](https://download.versatiles.org/satellite-raster/satellite-raster.versatiles) (1.7 TB, alpha)
- [Repository](https://github.com/versatiles-org/orthophotos)

> [!NOTE]
> Coverage is not uniform. Satellite imagery covers the whole planet up to about zoom level 12. Beyond that, the tileset is built from high-resolution orthophotos published by European national mapping agencies, so deep zoom levels are only available for a growing set of European countries, and the maximum zoom differs per region. Outside those regions, tiles above zoom 12 do not exist.

### Style

```js
{
  // ...
  "sources": {
    "versatiles-satellite": {
      "type": "raster",
      "tiles": ["https://tiles.versatiles.org/tiles/satellite-raster/{z}/{x}/{y}"],
      "tileSize": 512,
      "minzoom": 0,
      "maxzoom": 12,
      "attribution": "<a href=\"https://versatiles.org/sources/\">VersaTiles sources</a>"
    }
  },
  "layers": [
    {
      "id": "satellite",
      "type": "raster",
      "source": "versatiles-satellite"
    }
  ]
}
```

### Licence & Attribution

See the [repository](https://github.com/versatiles-org/orthophotos) for the full list of data sources and their attribution requirements.
