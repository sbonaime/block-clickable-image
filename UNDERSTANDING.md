# Understanding and scope

The requested block displays an image with clickable, named points and polygon areas. Each link has a
title, tooltip, destination, coordinates, color and optional blinking. Points have an MDI icon and
size; areas have a colored polygon without an icon. Tooltips show the title above the description,
with a configurable font size.
Coordinates are pixels in the original image, not its scaled display. An item has either exactly
one point or at least three; two points do not make an area. Image scale, alignment, caption and its
alignment are block parameters.

## Current phase

- Render manually authored YAML in a fenced block; use Wiki.js's existing code editor and preview.
- Select an image by File Manager picker or URL through the standard file parameter.
- Supply an example using the provided 1536 × 1024 building map.
- Report invalid YAML, coordinates, links and image load errors instead of silently ignoring them.
- `titleAlign` replaces the requested `title_align`: Wiki.js's package importer rejects underscores
  in prop names. The requested unquoted `{{x,y}}` notation is accepted even though it is not valid
  YAML; valid YAML `[[x, y], ...]` is also supported.

## Deferred visual editor

The user explicitly deferred the custom drawing editor to a second phase. It should show the image
in the insertion/editing workflow; allow placing a single point or at least three vertices for an
area; list created items; open their parameters by title; and remove items. Two-vertex areas must
not be saved. All listed per-item fields need editing, as do the block parameters. Coordinate
conversion must account for image scaling and responsive resizing.

The documented `.wkblock` API exposes built-in parameter types and built-in content editors, not a
way for a package to register a custom canvas in the Insert Block panel. This may require a Wiki.js
change or another supported extension mechanism; investigate against the actual target version
before choosing an integration. See the [editor extension proposal](https://docs.js.wiki/feedback/feature-let-custom-blocks-provide-their-own-content-editor-to-the-edit-content-button).

## Compatibility caveat

The published Wiki.js source consulted for this project is the `scarlett` development branch, whose
backend currently identifies itself as `3.0.0-dev`; no public 3.x release tag was found. Compatibility
with a particular Wiki.js 3.3 installation has not been established. Test the actual target before
deployment, including its file picker, Markdown rendering, sanitization and editor preview.
