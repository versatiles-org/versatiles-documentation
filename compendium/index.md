# Compendium

Reference material and specifications for the VersaTiles ecosystem. Where **Basics** introduces concepts and **Guides** walks through specific tasks, the **Compendium** documents the canonical details — the ideas, formats and contracts the project is built on.

## Foundations

- [**Introduction**](introduction.md) — How web maps work, why building one is hard, and how VersaTiles approaches the problem.
- [**A wider perspective**](wider_perspective.md) — Mission, core values and the principles that guide the project.

## Specifications

- [**Reference model**](specification_reference_model.md) — The four-layer architecture and the contracts between layers.
- [**Container format**](specification_container.md) — The on-disk structure of `.versatiles` files.
- [**Frontend bundle**](specification_frontend.md) — Contents and conventions of the prebuilt frontend package.
- [**Extended TileJSON**](specification_extended_tilejson.md) — Optional metadata fields that extend the TileJSON 3.0 spec.
- [**Feature tilesets**](specification_feature_tilesets.md) — Names and rules for features beyond Shortbread, such as land cover, contour lines and bathymetry: as tilesets of their own, or merged into another one.
- [**Shortbread schema extensions**](specification_shortbread_extensions.md) — Opt-in, beyond-spec features VersaTiles adds to the Shortbread vector-tile schema (3D buildings, localized names, …).
- [**Land cover tileset**](specification_shortbread_landcover.md) — An optional tileset from ESA WorldCover and OSM's land use, with one layer, `landcover`, at zoom 0–10. A style draws it as a separate source under OSM, to fill the land where OSM's land cover is sparse or missing.

## Ecosystem

- [**Tools**](tools.md) — Web tools and libraries built around VersaTiles.
