# VersaTiles Converter

The converter is a command in the [versatiles tool](https://github.com/versatiles-org/versatiles-rs) ([Install](install_versatiles.md)).

It can convert tileset between `versatiles`, `mbtiles` and `pmtiles` containers, `tar` archives and directories.

## Usage

```sh
versatiles convert [options] <src> <dest>
```

## Examples

Convert an `mbtiles` container to `versatiles`:

```sh
versatiles convert input.mbtiles dest.versatiles

```

Convert an directory containing tiles in `dir/z/x/y.ext` format to `pmtiles`:

```sh
versatiles convert dir dest.pmtiles
```

## Key Options

| Option                  | Description                                                                          |
| ----------------------- | ------------------------------------------------------------------------------------ |
| `--bbox <W,S,E,N>`      | Crop tiles to this geographic bounding box (decimal degrees)                         |
| `--bbox-border <tiles>` | Expand the bounding box by this many extra tiles on each side                        |
| `--min-zoom <z>`        | Discard tiles below this zoom level                                                  |
| `--max-zoom <z>`        | Discard tiles above this zoom level                                                  |
| `--tile-format <fmt>`   | Re-encode tiles — raster to `avif`, `jpg`, `png` or `webp`; vector to `mvt` or `mlt` |
| `-c, --compress <alg>`  | Re-compress tiles — `uncompressed`, `gzip`, `brotli`, `zstd`                         |

`--tile-format` converts raster tiles into another raster format and vector tiles into another vector format, never between the two. For raster formats it optionally takes a quality and an effort value, e.g. `webp,80` or `avif,90,50`. Vector tiles can be re-encoded between [Mapbox Vector Tiles](https://github.com/mapbox/vector-tile-spec) (`mvt`, formerly called `pbf`, which is still accepted as an alias) and [MapLibre Tiles](https://maplibre.org/maplibre-tile-spec/) (`mlt`); these take no quality or effort value:

```sh
versatiles convert --tile-format mlt osm-vector.versatiles osm-vector-mlt.versatiles
```

Run `versatiles convert --help` for the full option listing, including `--flip-y` and `--swap-xy`.

### Compression when writing MBTiles

MBTiles cannot store arbitrary combinations of format and compression: vector tiles must be **gzipped**, raster tiles must be **uncompressed**. Set the compression explicitly with `-c`:

```sh
# vector tiles
versatiles convert -c gzip osm-vector.versatiles osm-vector.mbtiles

# raster tiles
versatiles convert -c uncompressed satellite-raster.versatiles satellite-raster.mbtiles
```

Without `-c`, the output keeps the compression of the source, which MBTiles usually rejects.

The `versatiles`, `pmtiles` and `tar` targets accept any combination.

## Convert GeoJSON and other GIS data

`versatiles convert` also accepts a [VPL pipeline](https://versatiles.org/versatiles-rs/vpl/) as its input, so vector geo data can be turned into tiles in a single step. The [`from_geo`](https://versatiles.org/versatiles-rs/vpl/from_geo.html) operation reads GeoJSON (`.geojson`, `.json`), line-delimited GeoJSON (`.ndjson`, `.geojsonl`, `.geojsonseq`) and Esri Shapefiles (`.shp`):

```sh
versatiles convert '[,vpl](from_geo filename="places.geojson" layer_name="places" max_zoom=12)' places.versatiles
```

The `[,vpl](…)` prefix marks the argument as an inline pipeline rather than a filename. You can also write the pipeline into a `.vpl` file and pass that file instead.

Useful `from_geo` parameters (all of them are in the [`from_geo` reference](https://versatiles.org/versatiles-rs/vpl/from_geo.html)):

| Parameter                                   | Description                                                        |
| ------------------------------------------- | ------------------------------------------------------------------ |
| `layer_name`                                | Name of the layer in the output tiles (default: the filename stem) |
| `min_zoom` / `max_zoom`                     | Zoom range to emit                                                 |
| `properties_include` / `properties_exclude` | Keep only, or drop, the named feature properties                   |
| `polygon_simplify` / `line_simplify`        | Douglas-Peucker tolerance in tile pixels (default 4)               |
| `point_reduction_value`                     | Minimum distance between kept points, in tile pixels (default 16)  |

> [!TIP]
> Set `max_zoom` explicitly. If you omit it, the zoom range is guessed from the median size of the **line and polygon** features — point geometries are not measured at all. A dataset that is mostly points but contains a few large polygons can therefore end up with a far lower maximum zoom than you want.

For tabular point data, [`from_csv`](https://versatiles.org/versatiles-rs/vpl/from_csv.html) reads longitude and latitude columns directly:

```sh
versatiles convert '[,vpl](from_csv filename="quakes.csv" lon_column="longitude" lat_column="latitude")' quakes.versatiles
```

The [VPL reference](https://versatiles.org/versatiles-rs/vpl/) lists every operation (also available offline as `versatiles help pipeline`). Run `versatiles help source` for the data-source syntax.

If you already have a [tippecanoe](https://github.com/mapbox/tippecanoe)-based workflow, you can of course keep it and convert its output:

```sh
tippecanoe -o tmp.mbtiles src.geojson
versatiles convert tmp.mbtiles dest.versatiles
rm tmp.mbtiles
```
