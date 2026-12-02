# Building map

Upload the accompanying `building_map.png` to the Wiki.js File Manager under `image`, then insert:

````markdown
::block-clickable-image{src="/image/building_map.png" scale="50" align="center" title="Building map" titleAlign="center"}
```yaml
- title: Meeting room area
  tooltip_description: Open the meeting room guide.
  url: /guides/meeting-room
  area: {{120,200},{590,200},{590,425},{120,425}}
  color: blue
  blink: true

- title: Open office area
  tooltip_description: Open the office guide.
  url: /guides/open-office
  area: {{410,450},{930,450},{930,830},{410,830}}
  color: green
  blink: false

- title: Lounge area
  tooltip_description: Open the lounge guide.
  url: /guides/lounge
  area: {{940,200},{1210,200},{1210,425},{940,425}}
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
