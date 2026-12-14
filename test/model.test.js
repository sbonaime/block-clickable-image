import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseAreas, validateBounds, imageUrl } from '../block-clickable-image/model.js'

const item = (area, extra = '') => `- title: Room\n  url: /room\n  area: ${area}\n${extra}`

test('reads the requested brace notation and YAML coordinate lists', () => {
  const areas = parseAreas(item('{{34,45}}', '  icon: mdi-star-three-points\n') + item('[[151, 152], [200, 170], [175, 300]]'))
  assert.deepEqual(areas.map((area) => area.points), [[[34, 45]], [[151, 152], [200, 170], [175, 300]]])
  assert.equal(areas[0].icon, 'mdi:star-three-points')
})

test('rejects two points, malformed shapes and coordinates outside the image', () => {
  assert.throws(() => parseAreas(item('{{1,2},{3,4}}')), /at least three/)
  assert.throws(() => parseAreas(item('{{1,2},bad}')), /area/)
  assert.throws(() => validateBounds(parseAreas(item('{{101,3}}')), 100, 100), /exceed/)
})

test('rejects unsafe URLs and invalid display parameters', () => {
  assert.throws(() => parseAreas('- title: Unsafe\n  url: "java\\tscript:alert(1)"\n  area: [[1, 2]]'), /unsupported protocol/)
  assert.throws(() => parseAreas(item('[[1,2]]', '  icon_size: -1\n')), /icon_size/)
  assert.throws(() => parseAreas(item('[[1,2]]', '  icon_blink: "false"\n')), /blink/)
  assert.throws(() => parseAreas(item('[[1,2]]', '  tooltip_font_size: 0\n')), /tooltip_font_size/)
  assert.throws(() => imageUrl('javascript:alert(1)'), /HTTP or HTTPS/)
})

test('allows entries without a URL or tooltip description', () => {
  const [area] = parseAreas('- title: Room\n  area: [[1, 2], [5, 2], [5, 5]]')
  assert.equal(area.href, null)
  assert.equal(area.description, '')
})

test('treats blank optional YAML fields as omitted', () => {
  const [area] = parseAreas('- title: Room\n  tooltip_description:\n  url:\n  area: [[1, 2], [5, 2], [5, 5]]')
  assert.equal(area.href, null)
  assert.equal(area.description, '')
})

test('uses color and blink for points and areas without requiring area icons', () => {
  const areas = parseAreas(
    item('[[1,2]]', '  color: blue\n  icon_color: red\n  blink: true\n  tooltip_font_size: 20\n') +
    item('[[1,2],[5,2],[5,5]]', '  color: "#123456"\n  icon: no-such-icon\n  blink: true\n')
  )
  assert.deepEqual([areas[0].color, areas[0].blink, areas[0].tooltipFontSize], ['blue', true, 20])
  assert.deepEqual([areas[1].color, areas[1].blink, areas[1].icon], ['#123456', true, null])
})

test('retains existing icon_color and icon_blink entries', () => {
  const [area] = parseAreas(item('[[1,2],[5,2],[5,5]]', '  icon_color: green\n  icon_blink: true\n'))
  assert.equal(area.color, 'green')
  assert.equal(area.blink, true)
  assert.equal(area.tooltipFontSize, 14)
})

test('resolves wiki file paths and preserves explicit addresses', () => {
  assert.equal(imageUrl('/image/building_map.png'), '/_files/image/building_map.png')
  assert.equal(imageUrl('/_files/image/building_map.png'), '/_files/image/building_map.png')
  assert.equal(imageUrl('https://example.com/image.png'), 'https://example.com/image.png')
})

test('building map example has three areas and three differently styled points', () => {
  const markdown = readFileSync(new URL('../examples/building-map.md', import.meta.url), 'utf8')
  const source = markdown.split('```yaml\n')[1].split('\n```')[0]
  const entries = parseAreas(source)
  validateBounds(entries, 1536, 1024)
  const points = entries.filter((entry) => entry.points.length === 1)
  const areas = entries.filter((entry) => entry.points.length > 1)
  assert.equal(areas.length, 3)
  assert.equal(points.length, 3)
  const star = areas.find((area) => area.title === 'Meeting room star')
  const triangle = areas.find((area) => area.title === 'Lounge triangle')
  assert.equal(star?.points.length, 10)
  assert.equal(triangle?.points.length, 3)
  const turns = star.points.map(([x, y], index) => {
    const [nextX, nextY] = star.points[(index + 1) % star.points.length]
    const [afterX, afterY] = star.points[(index + 2) % star.points.length]
    return (nextX - x) * (afterY - nextY) - (nextY - y) * (afterX - nextX)
  })
  assert.ok(turns.some((turn) => turn < 0) && turns.some((turn) => turn > 0), 'star must be concave')
  assert.equal(new Set(points.map((point) => point.icon)).size, 3)
  assert.ok(areas.some((area) => area.blink))
  assert.ok(points.some((point) => point.blink))
  for (const point of points) {
    const [x, y] = point.points[0]
    const radius = point.size * 1536 / 200
    for (const area of areas) {
      let inside = false
      for (let i = 0, j = area.points.length - 1; i < area.points.length; j = i++) {
        const [ax, ay] = area.points[j]
        const [bx, by] = area.points[i]
        if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside
        const dx = bx - ax
        const dy = by - ay
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
        assert.ok(Math.hypot(x - ax - t * dx, y - ay - t * dy) > radius, `${point.title} overlaps ${area.title}`)
      }
      assert.equal(inside, false, `${point.title} is inside ${area.title}`)
    }
  }
})
