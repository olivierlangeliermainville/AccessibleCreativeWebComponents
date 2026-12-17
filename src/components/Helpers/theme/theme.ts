// Theme colours for things that can't read CSS, like WebGL and <canvas>. Framework-neutral.
//
//   themeColor('var(--color-secondary)', container) // 0xRRGGBB, what three.js's Color takes
//
// Any CSS colour works, var() and color-mix() included. The browser resolves it on a hidden
// element inside `scope`, so a variable set on a wrapper is picked up too; a 1×1 canvas then
// turns whatever colour syntax it reports (rgb, oklab, color()…) into sRGB bytes.
// Read it again when the theme changes while the scene is on screen: onThemeChange, below.

// Fire this on the document whenever the page's theme colours change (a theme switched, a brand
// edited), so what drew with themeColor() can read its colours again:
//   document.dispatchEvent(new Event(THEME_CHANGE))
export const THEME_CHANGE = 'a11m:theme-change'

// For an element that carries its colours as JSON instead of CSS variables, e.g. a component
// rendered where its stylesheet can't reach: <div data-a11m-colors='{"--color-primary":"#…"}'>.
// themeColor() fills var() from the closest one, and onThemeChange() watches it for changes.
export const THEME_COLORS_ATTRIBUTE = 'data-a11m-colors'

let pixel: CanvasRenderingContext2D | null | undefined

function fromAttribute(value: string, scope: Element) {
    const holder = scope.closest(`[${THEME_COLORS_ATTRIBUTE}]`)
    if (!holder) return value
    let colors: Record<string, string>
    try {
        colors = JSON.parse(holder.getAttribute(THEME_COLORS_ATTRIBUTE) ?? '{}')
    } catch {
        return value
    }
    return value.replace(/var\(\s*(--[\w-]+)\s*\)/g, (match, name: string) => colors[name] ?? match)
}

/**
 * A CSS colour as the page draws it inside `scope`, as a 0xRRGGBB number. Returns `fallback`
 * when it can't be read (no canvas, as on the server or in tests).
 */
export function themeColor(value: string, scope: Element = document.documentElement, fallback = 0x000000): number {
    value = fromAttribute(value, scope)
    const probe = document.createElement('span')
    probe.style.color = value
    probe.style.display = 'none'
    scope.appendChild(probe)
    const resolved = getComputedStyle(probe).color
    probe.remove()

    try {
        pixel ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
    } catch {
        pixel = null // jsdom without the canvas package throws here
    }
    if (!pixel || !resolved) return fallback

    pixel.clearRect(0, 0, 1, 1)
    pixel.fillStyle = resolved
    pixel.fillRect(0, 0, 1, 1)
    const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data
    return (r << 16) | (g << 8) | b
}

/**
 * Calls `callback` when the colours `scope` is drawn in may have changed: THEME_CHANGE fired on
 * the document, or a new data-a11m-colors on the element holding them. Read the colours again
 * with themeColor() in it. Several changes in a row (a colour being dragged) are read once per
 * frame. Returns a stop function.
 *
 *   const stop = onThemeChange(container, () => material.color.set(themeColor('var(--color-primary)', container)))
 */
export function onThemeChange(scope: Element, callback: () => void): () => void {
    let frame = 0
    const schedule = () => {
        cancelAnimationFrame(frame)
        frame = requestAnimationFrame(() => callback())
    }
    document.addEventListener(THEME_CHANGE, schedule)
    const holder = scope.closest(`[${THEME_COLORS_ATTRIBUTE}]`)
    const observer = holder ? new MutationObserver(schedule) : undefined
    if (holder) observer!.observe(holder, { attributes: true, attributeFilter: [THEME_COLORS_ATTRIBUTE] })
    return () => {
        cancelAnimationFrame(frame)
        document.removeEventListener(THEME_CHANGE, schedule)
        observer?.disconnect()
    }
}
