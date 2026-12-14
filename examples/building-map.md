# Building map

Upload the accompanying `building_map.png` to the Wiki.js File Manager under `image`, then insert:

````markdown
::block-clickable-image{src="/image/building_map.png" scale="50" align="center" title="Building map" titleAlign="center"}
```yaml
- title: Meeting room star
  tooltip_description: Open the meeting room guide.
  url: /guides/meeting-room
  area: {{355,200},{383,273},{462,277},{400,323},{421,398},{355,352},{289,398},{310,323},{248,277},{327,273}}
  color: blue
  blink: true

- title: Open office area
  tooltip_description: Open the office guide.
  url: /guides/open-office
  area: {{410,450},{930,450},{930,830},{410,830}}
  color: green
  blink: false

- title: Lounge triangle
  tooltip_description: Open the lounge guide.
  url: /guides/lounge
  area: {{1075,205},{1200,410},{950,410}}
  color: purple
  blink: true

- title: West office
  tooltip_description: Open the west office guide.
  url: /guides/west-office
  area: {{215,535}}
  icon: mdi-star-three-points
  color: red
  icon_size: 4
  blink: true
  tooltip_font_size: 16

- title: South office
  tooltip_description: Open the south office guide.
  url: /guides/south-office
  area: {{230,765}}
  icon: mdi-account-group
  color: orange
  icon_size: 4
  blink: true
  tooltip_font_size: 14

- title: East office
  tooltip_description: Open the east office guide.
  url: /guides/east-office
  area: {{1320,285}}
  icon: mdi-coffee
  color: purple
  icon_size: 4
  blink: false
  tooltip_font_size: 14
```
::
````
