# Feature Tilesets

> **Status** Draft | Last updated 2026-12-24

## Introduction

Some map features are not part of OpenStreetMap's data or of the [Shortbread schema](https://shortbread-tiles.org/): land cover, contour lines, water depths, shaded relief. VersaTiles provides each of them as a **feature**: one vector tile layer with a fixed name and fixed attributes.

A feature reaches a map in one of two ways:

- **Separate:** in a tileset of its own, such as `contour-vector`, which a style adds as a second source.
- **Merged:** as an additional layer in another vector tileset, usually `osm-vector`.

This page defines the names and the rules for both, so that a client such as [@versatiles/style](https://github.com/versatiles-org/versatiles-style) can find a feature in either place and draw it the same way.

The key words MUST, SHOULD and MAY are to be interpreted as described in [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119).

---

## Registry

| Feature        | Tileset                | Layer            | Required attributes            | Optional attributes                          | Geometry | `tile_schema`                   | Status    |
| -------------- | ---------------------- | ---------------- | ------------------------------ | -------------------------------------------- | -------- | ------------------------------- | --------- |
| Land cover     | `landcover-vector`     | `landcover`      | `kind`: String                 | –                                            | polygons | `versatiles/landcover@1.0`      | published |
| Contour lines  | `contour-vector`       | `contours`       | `ele`: Number, `level`: Number | –                                            | lines    | `versatiles/contours@1.0`       | published |
| Bathymetry     | `bathymetry-vector`    | `bathymetry`     | `min_depth`: Number            | –                                            | polygons | `versatiles/bathymetry@1.0`     | published |
| Hillshade      | `hillshade-vector`     | `hillshade`      | `shade`: String                | –                                            | polygons | `versatiles/hillshade@1.0`      | published |
| Mountain peaks | `mountain-peak-vector` | `mountain_peaks` | `kind`: String                 | `name`, `name_<code>`: String, `ele`: Number | points   | `versatiles/mountain_peaks@1.0` | reserved  |

Every feature in the layer has the **required** attributes; clients use them to recognise the layer. **Optional** attributes are there only where the data has a value, such as the name of a peak. "Reserved" means that the names are fixed, but no such tileset is published.

### Attributes

**`landcover`**

- `kind`: one of the [land cover kinds](specification_shortbread_landcover.md#esa-worldcover--kind-mapping).

**`contours`**

- `ele`: height of the line in metres above sea level.
- `level`: `1` for major lines, which a style emphasises and labels, `0` for minor ones.

**`bathymetry`**

- `min_depth`: shallow edge of the depth range in metres below sea level, as a positive number. The [tileset's description](../basics/tilesets.md#bathymetry) lists the ranges.

**`hillshade`**

- `shade`: `light` or `dark`.

**`mountain_peaks`**

- `kind`: `peak`, `volcano`, `saddle` or `mountain_pass`.
- `name`, `name_<code>` (optional): names, as in Shortbread's layers.
- `ele` (optional): height in metres above sea level.

The published `osm-vector` tileset has this layer merged in, as a [Shortbread schema extension](specification_shortbread_extensions.md).

---

## Rules for tilesets

### Every feature layer

- The layer MUST have the name from the registry, and all its features MUST have the required attributes.
- Lengths, heights and depths MUST be in metres.
- A layer MAY have more attributes than listed here. Clients MUST ignore those they don't know.
- The TileJSON MUST list the layer in `vector_layers`, with its `id`, all required attributes in `fields`, and the layer's own `minzoom` and `maxzoom`. In a merged tileset these often differ from the tileset's zoom range, and clients need them to know where the data ends.

### Separate tilesets

- The tileset MUST have the name from the registry. The container is then called `<tileset>.versatiles`, following the [filename rule](specification_reference_model.md#requirementsrecommendations), and is served at `/tiles/<tileset>/`.
- The tileset MUST have the layer of its feature and no other.
- The TileJSON MUST declare the [`tile_schema`](specification_extended_tilejson.md#property-tile_schema) from the registry, and SHOULD declare `"type": "overlay"`.
- The TileJSON MUST have an `attribution` if the data requires one.

### Merged tilesets

- The layer MUST be the same as in the separate tileset: same name, same attributes, same meaning.
- The tileset keeps the `tile_schema` of its base, such as `shortbread@1.1`. Additional layers don't change it.
- The `attribution` MUST include those of all merged features.
- A tileset of several features without a base map, such as contour lines with bathymetry, is a merged tileset too. Its `tile_schema` is `other`.

`from_merged_vector` in versatiles-rs does all of this. The base comes first:

```vpl
from_merged_vector [
  from_container filename="osm-vector.versatiles",
  from_container filename="contour-vector.versatiles"
]
```

---

## Rules for clients

### Detecting a feature

Detection needs the TileJSON; the tiles themselves don't have to be loaded. A tileset provides a feature if both are true:

1. `vector_layers` has a layer with the feature's name, and its `fields` have all required attributes.
2. The tileset is one that follows these rules. That is the case if any of these applies:
   - `tile_schema` is the feature's own, in a version the client supports,
   - `tile_schema` starts with `shortbread`,
   - `tile_schema` is `other` or missing, and the tileset has either Shortbread's `land` layer or no layers other than those in the registry.

The second condition is necessary because layer names are not unique: OpenMapTiles, Protomaps and Mapbox also have a `landcover` layer, with other values.

A missing layer means that the tileset has no such data. In an extract, that can simply be because the area has none.

### Choosing the source

A client SHOULD look for a feature in this order:

1. the source the user specified for it
2. the base map's vector source, if its TileJSON is known and provides the feature
3. the separate tileset at its default path, `/tiles/<tileset>/tiles.json`

### Above the last zoom level

MapLibre overzooms whole sources, not single layers. So the two ways differ above the layer's `maxzoom`:

- **Separate:** the source ends there, and its tiles are overzoomed.
- **Merged:** if the tileset continues to higher zoom levels, the feature disappears from them. A client SHOULD fade it out between the layer's `maxzoom` and `maxzoom + 1`.

---

## Changing or adding a feature

- **Compatible changes** add optional attributes, or new values to an attribute that clients can ignore. They increase the minor version, e.g. `@1.1`.
- **Incompatible changes** rename or remove an attribute, or change its meaning or unit. They increase the major version **and need a new layer name**, because a merged layer has no version that a client could check.
- **A new feature** needs an entry in the registry before its tileset is published. The tileset is named `<content>-vector`, with the content in the singular. The layer name uses lowercase letters and `_`, and MUST NOT be the name of a Shortbread layer.

---

## Checking a server

[`scripts/check-feature-tilesets.ts`](https://github.com/versatiles-org/versatiles-documentation/blob/main/scripts/check-feature-tilesets.ts) reads the registry above and checks every published feature on a server against the rules that the TileJSON can show:

```sh
npm run check:tilesets                           # tiles.versatiles.org
npm run check:tilesets -- http://localhost:8080  # any other server
```

## References

- [Extended TileJSON](specification_extended_tilejson.md): `tile_schema`
- [Land cover tileset](specification_shortbread_landcover.md): the contract of `landcover` in detail
- [Tilesets](../basics/tilesets.md): downloads, licences and attribution
