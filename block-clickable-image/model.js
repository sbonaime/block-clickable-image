import { load } from 'js-yaml'

const COORDINATES = /^\{\s*(\{\s*\d+(?:\.\d+)?\s*,\s*\d+(?:\.\d+)?\s*\}\s*(?:,\s*\{\s*\d+(?:\.\d+)?\s*,\s*\d+(?:\.\d+)?\s*\}\s*)*)\}$/

function coordinates(value) {
  if (typeof value === 'string') {
    if (!COORDINATES.test(value.trim())) throw new Error('area must contain coordinate pairs, for example {{34,45},{100,120},{40,120}}')
    return [...value.matchAll(/\{\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*\}/g)]
      .map((pair) => [Number(pair[1]), Number(pair[2])])
  }
  if (!Array.isArray(value) || !value.every((pair) =>
    Array.isArray(pair) && pair.length === 2 &&
    pair.every((number) => typeof number === 'number' && Number.isFinite(number) && number >= 0)
  )) throw new Error('area must be coordinate pairs such as [[34, 45]]')
  return value
}

function safeHref(value, base) {
  if (typeof value !== 'string' || !value.trim()) throw new Error('url is required')
  const text = value.trim()
  let url
  try {
    url = new URL(text, base)
  } catch {
    throw new Error('url is not a valid address')
  }
  if (!['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol)) {
    throw new Error('url uses an unsupported protocol')
  }
  return text
}

export function parseAreas(source, base = 'https://example.invalid/') {
  // The requested {{x,y}} notation is not YAML; quote it before handing the document to the YAML parser.
  const normalized = source.replace(/^(\s*area\s*:\s*)(\{\{[^\n]*\}\})(\s*(?:#.*)?)$/gm, '$1"$2"$3')
  const data = load(normalized)
  if (data == null) return []
  if (!Array.isArray(data)) throw new Error('The YAML must be a list of points or areas')
  return data.map((item, index) => {
    try {
      if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('expected a mapping')
      if (typeof item.title !== 'string' || !item.title.trim()) throw new Error('title is required')
      const points = coordinates(item.area)
      if (points.length !== 1 && points.length < 3) throw new Error('an area needs at least three points; a point needs exactly one')
      const href = item.url === undefined || item.url === null || (typeof item.url === 'string' && !item.url.trim())
        ? null : safeHref(item.url, base)
      let icon = null
      let size = null
      if (points.length === 1) {
        icon = item.icon ?? 'mdi:map-marker'
        if (typeof icon !== 'string' || !/^(?:mdi:|mdi-)[a-z0-9]+(?:-[a-z0-9]+)*$/.test(icon)) {
          throw new Error('icon must be an MDI icon, for example mdi:map-marker')
        }
        icon = icon.replace(/^mdi-/, 'mdi:')
        size = item.icon_size ?? 4
        if (typeof size !== 'number' || !Number.isFinite(size) || size <= 0 || size > 100) {
          throw new Error('icon_size must be a number greater than 0 and at most 100')
        }
      }
      const color = item.color ?? item.icon_color ?? 'red'
      if (typeof color !== 'string' || !/^(?:[a-zA-Z]+|#[\da-fA-F]{3,4}|#[\da-fA-F]{6}|#[\da-fA-F]{8})$/.test(color)) {
        throw new Error('color must be a color name or hex color')
      }
      const blink = item.blink ?? item.icon_blink ?? false
      if (typeof blink !== 'boolean') throw new Error('blink must be true or false')
      if (item.tooltip_description !== undefined && item.tooltip_description !== null &&
        typeof item.tooltip_description !== 'string') throw new Error('tooltip_description must be text')
      const tooltipFontSize = item.tooltip_font_size ?? 14
      if (typeof tooltipFontSize !== 'number' || !Number.isFinite(tooltipFontSize) || tooltipFontSize <= 0 || tooltipFontSize > 100) {
        throw new Error('tooltip_font_size must be a number greater than 0 and at most 100 pixels')
      }
      return {
        title: item.title.trim(), description: item.tooltip_description ?? '', href, points,
        icon, color, size, blink, tooltipFontSize
      }
    } catch (error) {
      throw new Error(`Item ${index + 1}: ${error.message}`)
    }
  })
}

export function validateBounds(areas, width, height) {
  for (const [index, area] of areas.entries()) {
    if (area.points.some(([x, y]) => x > width || y > height)) {
      throw new Error(`Item ${index + 1}: coordinates exceed the image dimensions (${width} × ${height})`)
    }
  }
}

export function imageUrl(value, base = 'https://example.invalid/') {
  const address = value.trim()
  if (!address) return ''
  const resolved = /^(?:[a-z][a-z0-9+.-]*:|\/\/|\/_)/i.test(address)
    ? address : '/_files/' + address.replace(/^\/+/, '')
  let url
  try {
    url = new URL(resolved, base)
  } catch {
    throw new Error('Image source is not a valid address')
  }
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Image source must use HTTP or HTTPS')
  return resolved
}
