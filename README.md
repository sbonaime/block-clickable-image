# Wiki.js clickable image block

A [Wiki.js](https://js.wiki/) 3.x custom content block that overlays linked points and polygon areas on an image.
See [UNDERSTANDING.md](UNDERSTANDING.md) for scope and compatibility notes.

![Animated illustration of three areas and three points on the building map](examples/building-map.gif)

The illustration shows the [building map example](examples/building-map.md), including a star and
a triangle area; some areas and points blink. Point icons use [Material Design Icons](https://github.com/Templarian/MaterialDesign)
([Apache 2.0](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE)).

## Build and install

The build produces `packages/block-clickable-image.wkblock`. To build it:

1. Use a Wiki.js source checkout matching your installation. The public development checkout is:
   `git clone --branch scarlett https://github.com/requarks/wiki.git`. Its documented build requires
   Node.js 26 or newer.
2. Copy this project's `block-clickable-image` directory into the checkout's `blocks/` directory.
3. In the checkout's `blocks/`, run `npm ci` and `npm run package -- block-clickable-image`.
4. Upload `blocks/packages/block-clickable-image.wkblock` under **Administration → Content Blocks →
   Install Block...**, and enable it.

The target Wiki.js must support `.wkblock` packages, the `file` property type and the built-in `code`
content editor. The public development branch is not proof of compatibility with any particular 3.3
release; validate on your target instance. See the [upstream block documentation](https://docs.js.wiki/dev/blocks).

## Use

Upload an image to the File Manager, then insert **Clickable Image**. Choose it with the file picker
or enter a URL in **Image**; enter the block parameters. Use **Edit Content** to edit the YAML and
preview the block. The image file is separate from the block package.
[examples/building-map.md](examples/building-map.md) uses the supplied [building_map.png](building_map.png).

| Parameter | Meaning |
| --- | --- |
| `src` | File Manager path or HTTP(S) URL. `/image/a.png` resolves to `/_files/image/a.png`. |
| `scale` | Percent of the original width, default 100. The image also shrinks to fit its container. |
| `align` | Image alignment: `left`, `center`, or `right`. |
| `title` | Optional caption and image alternative text. |
| `titleAlign` | Caption alignment: `left`, `center`, or `right` (default `center`). |

Coordinates refer to original image pixels, with `(0,0)` at its top left. One pair creates a point;
three or more create a polygon. Two pairs are rejected. The requested notation
`area: {{34,45},{100,45},{100,100}}` is accepted, as is ordinary YAML:
`area: [[34, 45], [100, 45], [100, 100]]`. Quote the brace notation if using a general YAML editor.

Each entry requires `title` and `area`. `url` is optional; an omitted or blank value leaves the point
or area without a destination but its tooltip remains available. Optional fields are:

| Field | Meaning |
| --- | --- |
| `url` | Point or area destination; relative paths, HTTP(S), `mailto` and `tel` are supported. |
| `tooltip_description` | Optional text below the title in the tooltip; blank values are omitted. |
| `tooltip_font_size` | Tooltip font size in pixels, greater than 0 and at most 100; default 14. |
| `color` | CSS color name or hex for the point icon or polygon; default red. Quote hex values in YAML. |
| `blink` | Whether the point icon or polygon blinks; default false. |
| `icon` | Points only: MDI icon such as `mdi-star-three-points` or `mdi:star-three-points`; default `mdi:map-marker`. |
| `icon_size` | Points only: percentage of displayed image width; default 4. |

Areas have no icon. For existing pages `icon_color` and `icon_blink` remain supported as aliases for
`color` and `blink`; the new names take precedence. Tooltips appear on hover and keyboard focus.
The image caption is not a tooltip.
Point icons load from the wiki's `/_icons/mdi/` endpoint; unavailable icons cause an error. Motion
respects the reader's reduced-motion preference. Link URLs may be relative, HTTP(S), mailto or tel.

The example's destination pages must be created or replaced with your own paths. An invalid item
prevents rendering and shows an error. Empty YAML lists display only the image.

## Development

Run `npm install` and `npm test` from this project for the focused model tests. These do not replace
testing the package on a Wiki.js instance.
