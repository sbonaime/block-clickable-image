import { LitElement, html, css, svg, nothing } from 'lit'
import { styleMap } from 'lit/directives/style-map.js'
import { parseAreas, validateBounds, imageUrl } from './model.js'

export class BlockClickableImageElement extends LitElement {
  static definition = {
    block: 'clickable-image',
    version: '0.2.1',
    name: 'Clickable Image',
    description: 'An image with linked points and polygon areas.',
    icon: 'image',
    contentEditor: 'code',
    template: `\`\`\`yaml
- title: Example point
  tooltip_description: Open the guide.
  url: /guides
  area: {{34,45}}
  icon: mdi-star-three-points
  color: red
  icon_size: 4
  blink: false
  tooltip_font_size: 14
\`\`\``,
    props: [
      { name: 'src', type: 'file', accept: 'image/*', label: 'Image', hint: 'Choose an image or enter its URL.', required: true, default: '' },
      { name: 'scale', type: 'number', label: 'Scale (%)', hint: 'Percentage of the original image width.', default: 100 },
      { name: 'align', type: 'select', label: 'Image alignment', options: ['left', 'center', 'right'], default: 'left' },
      { name: 'title', type: 'string', label: 'Title', default: '' },
      { name: 'titleAlign', type: 'select', label: 'Title alignment', options: ['left', 'center', 'right'], default: 'center' }
    ]
  }

  static properties = {
    src: { type: String }, scale: { type: Number }, align: { type: String },
    title: { type: String }, titleAlign: { type: String, attribute: 'titlealign' },
    _areas: { state: true }, _error: { state: true },
    _width: { state: true }, _height: { state: true }, _loadedSrc: { state: true },
    _imageError: { state: true }, _iconError: { state: true },
    _hovered: { state: true }, _focused: { state: true }
  }

  static styles = css`
    :host { display: block; }
    .block { margin-bottom: 16px; }
    figure { margin: 0; width: fit-content; max-width: 100%; }
    figure.center { margin-left: auto; margin-right: auto; }
    figure.right { margin-left: auto; }
    .image { position: relative; }
    img { display: block; width: 100%; height: auto; }
    .overlay { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
    .overlay a { cursor: pointer; }
    polygon { fill: color-mix(in srgb, var(--color) 20%, transparent); stroke: var(--color); stroke-width: 2; vector-effect: non-scaling-stroke; }
    .overlay a:hover polygon, .overlay a:focus polygon { fill: color-mix(in srgb, var(--color) 35%, transparent); stroke-width: 3; }
    .overlay a:focus { outline: none; }
    .marker { position: absolute; transform: translate(-50%, -50%); aspect-ratio: 1; background: var(--color); mask: var(--icon) center / contain no-repeat; pointer-events: none; }
    .blink { animation: blink 1s ease-in-out infinite alternate; }
    .point { position: absolute; transform: translate(-50%, -50%); aspect-ratio: 1; border-radius: 50%; }
    .point .marker { inset: 0; width: 100%; transform: none; }
    .point:focus-visible { outline: 3px solid #1976d2; outline-offset: 3px; }
    .tooltip { position: absolute; z-index: 1; width: max-content; max-width: min(16rem, 100%); box-sizing: border-box; padding: 3px 6px; border: 1px solid #b8b8b8; border-radius: 3px; background: #ffffe1; color: #222; box-shadow: 0 1px 3px #0003; overflow-wrap: anywhere; pointer-events: none; }
    .tooltip-title { display: block; font-weight: 700; }
    .tooltip-description { margin-top: 2px; white-space: pre-wrap; }
    figcaption { margin-top: 8px; overflow-wrap: anywhere; }
    .error { border: 1px dashed currentColor; padding: 1rem; color: var(--q-negative, #c10015); white-space: pre-wrap; }
    @keyframes blink { from { opacity: 1; } to { opacity: .2; } }
    @media (prefers-reduced-motion: reduce) { .blink { animation: none; } }
  `

  constructor() {
    super()
    this.src = ''
    this.scale = 100
    this.align = 'left'
    this.title = ''
    this.titleAlign = 'center'
    this._areas = []
    this._error = ''
    this._width = 0
    this._height = 0
    this._loadedSrc = ''
    this._imageError = ''
    this._iconError = ''
    this._hovered = null
    this._focused = null
  }

  willUpdate(changed) {
    if (changed.has('src')) this._imageError = ''
  }

  async firstUpdated() {
    try {
      const fence = this.querySelector('pre')
      if (!fence) throw new Error('Put the point and area list inside a fenced YAML code block.')
      this._areas = parseAreas(fence.textContent ?? '', window.location.href)
    } catch (error) {
      this._error = error.message
      return
    }
    for (const icon of new Set(this._areas.map((area) => area.icon).filter(Boolean))) {
      try {
        const response = await fetch(`/_icons/mdi/${icon.slice(4)}.svg`)
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
      } catch (error) {
        this._iconError = `Could not load icon ${icon}: ${error.message}`
        return
      }
    }
  }

  _onLoad(event) {
    const image = event.currentTarget
    this._loadedSrc = this.src
    this._width = image.naturalWidth
    this._height = image.naturalHeight
  }

  _tooltipPosition(area, event) {
    const rect = this.renderRoot.querySelector('.image').getBoundingClientRect()
    if (event.type === 'pointerenter') {
      return { area, x: (event.clientX - rect.left) / rect.width * 100, y: (event.clientY - rect.top) / rect.height * 100 }
    }
    const x = area.points.reduce((sum, point) => sum + point[0], 0) / area.points.length
    const y = area.points.reduce((sum, point) => sum + point[1], 0) / area.points.length
    return { area, x: x / this._width * 100, y: y / this._height * 100 }
  }

  _marker(area, active) {
    const name = area.icon.slice(4)
    const styles = {
      left: `${area.points[0][0] / this._width * 100}%`,
      top: `${area.points[0][1] / this._height * 100}%`,
      width: `${area.size}%`,
      '--color': area.color,
      '--icon': `url("/_icons/mdi/${name}.svg")`
    }
    return html`<a class="point" style=${styleMap(styles)} href=${area.href ?? nothing}
      role=${area.href ? nothing : 'img'} tabindex=${area.href ? nothing : '0'} aria-label=${area.title}
      aria-describedby=${active === area ? 'map-tooltip' : nothing}
      @pointerenter=${(event) => { this._hovered = this._tooltipPosition(area, event) }}
      @pointerleave=${() => { this._hovered = null }}
      @focus=${(event) => { this._focused = this._tooltipPosition(area, event) }}
      @blur=${() => { this._focused = null }}>
      <span class="marker ${area.blink ? 'blink' : ''}"></span>
    </a>`
  }

  render() {
    let src
    try {
      src = imageUrl(this.src, window.location.href)
      if (!Number.isFinite(this.scale) || this.scale <= 0 || this.scale > 1000) throw new Error('Scale must be greater than 0 and at most 1000 percent.')
      for (const [index, area] of this._areas.entries()) {
        if (!CSS.supports('color', area.color)) throw new Error(`Item ${index + 1}: color is not a recognized color`)
      }
      if (this._loadedSrc === this.src && this._width) validateBounds(this._areas, this._width, this._height)
    } catch (error) {
      return html`<div class="error" role="alert">${error.message}</div>`
    }
    if (this._error) return html`<div class="error" role="alert">${this._error}</div>`
    if (this._imageError) return html`<div class="error" role="alert">${this._imageError}</div>`
    if (this._iconError) return html`<div class="error" role="alert">${this._iconError}</div>`
    if (!src) return html`<div class="error">Choose an image in the block parameters.</div>`
    const ready = this._loadedSrc === this.src && this._width > 0
    const alignment = ['left', 'center', 'right'].includes(this.align) ? this.align : 'left'
    const titleAlign = ['left', 'center', 'right'].includes(this.titleAlign) ? this.titleAlign : 'center'
    const tooltip = this._hovered ?? this._focused
    return html`<div class="block" title="">
      <figure class=${alignment} style=${styleMap({ width: ready ? `${this._width * this.scale / 100}px` : '100%' })}>
        <div class="image">
          <img src=${src} alt=${this.title || 'Clickable image'} @load=${this._onLoad}
            @error=${() => { this._imageError = 'The image could not be loaded. Check its address and access permissions.' }}>
          ${ready ? html`
            <svg class="overlay" viewBox="0 0 ${this._width} ${this._height}" aria-label="Clickable areas">
              ${this._areas.filter((area) => area.points.length > 1).map((area) => svg`
                <a href=${area.href ?? nothing} role=${area.href ? nothing : 'img'}
                  tabindex=${area.href ? nothing : '0'} aria-label=${area.title}
                  aria-describedby=${tooltip?.area === area ? 'map-tooltip' : nothing}
                  @pointerenter=${(event) => { this._hovered = this._tooltipPosition(area, event) }}
                  @pointerleave=${() => { this._hovered = null }}
                  @focus=${(event) => { this._focused = this._tooltipPosition(area, event) }}
                  @blur=${() => { this._focused = null }}>
                  <polygon class=${area.blink ? 'blink' : ''} style=${styleMap({ '--color': area.color })}
                    points=${area.points.map((point) => point.join(',')).join(' ')}></polygon>
                </a>`)}
            </svg>
            ${this._areas.filter((area) => area.points.length === 1).map((area) => this._marker(area, tooltip?.area))}
            ${tooltip ? html`<div id="map-tooltip" role="tooltip" class="tooltip"
              style=${styleMap({
                left: `${Math.min(100, Math.max(0, tooltip.x))}%`,
                top: `calc(${tooltip.y}% + ${tooltip.y > 50 ? '-8px' : '8px'})`,
                transform: `translate(-${Math.min(100, Math.max(0, tooltip.x))}%, ${tooltip.y > 50 ? '-100%' : '0'})`,
                fontSize: `${tooltip.area.tooltipFontSize}px`
              })}>
              <span class="tooltip-title">${tooltip.area.title}</span>
              ${tooltip.area.description ? html`<div class="tooltip-description">${tooltip.area.description}</div>` : nothing}
            </div>` : nothing}
          ` : null}
        </div>
        ${this.title ? html`<figcaption style=${styleMap({ textAlign: titleAlign })}>${this.title}</figcaption>` : null}
      </figure>
    </div>`
  }
}

window.customElements.define('block-clickable-image', BlockClickableImageElement)
