// Framework-neutral Slider logic, shared by the React and Vue builds

export type Orientation = 'horizontal' | 'vertical'

export type SliderConfig = {
    min: number
    max: number
    step: number
    // PageUp / PageDown
    largeStep: number
    // Thumbs keep at least this many steps apart
    minStepsBetweenThumbs: number
}

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)

// Rounds away floating point noise from step arithmetic (0.1 + 0.2)
function decimals(n: number) {
    const text = String(n)
    const dot = text.indexOf('.')
    return dot === -1 ? 0 : text.length - dot - 1
}

/** Snaps to the nearest step, counted from min, and keeps it within range. */
export function snap(value: number, { min, max, step }: Pick<SliderConfig, 'min' | 'max' | 'step'>) {
    const snapped = Math.round((value - min) / step) * step + min
    const precision = Math.max(decimals(step), decimals(min))
    return clamp(Number(snapped.toFixed(precision)), min, max)
}

/** The range one thumb may move in: between its neighbours, minus the gap they must keep. */
export function thumbBounds(values: readonly number[], index: number, config: SliderConfig) {
    const gap = config.minStepsBetweenThumbs * config.step
    return {
        min: index > 0 ? values[index - 1] + gap : config.min,
        max: index < values.length - 1 ? values[index + 1] - gap : config.max,
    }
}

/** Puts one thumb at a new value (snapped and kept between its neighbours), returning new values. */
export function setThumb(values: number[], index: number, value: number, config: SliderConfig): number[] {
    const bounds = thumbBounds(values, index, config)
    const next = clamp(snap(value, config), bounds.min, bounds.max)
    if (next === values[index]) return values
    return values.map((v, i) => (i === index ? next : v))
}

/**
 * The value a key moves a thumb to, or null for keys the slider doesn't use. Up and Right raise the
 * value; in right-to-left pages, Left raises a horizontal slider instead.
 */
export function keyValue(key: string, value: number, config: SliderConfig, bounds: { min: number; max: number }, rtl: boolean, orientation: Orientation) {
    const flip = rtl && orientation === 'horizontal' ? -1 : 1
    switch (key) {
        case 'ArrowUp':
            return value + config.step
        case 'ArrowDown':
            return value - config.step
        case 'ArrowRight':
            return value + config.step * flip
        case 'ArrowLeft':
            return value - config.step * flip
        case 'PageUp':
            return value + config.largeStep
        case 'PageDown':
            return value - config.largeStep
        case 'Home':
            return bounds.min
        case 'End':
            return bounds.max
        default:
            return null
    }
}

/** The value under the pointer, from the track's box. */
export function pointerValue(
    point: { x: number; y: number },
    rect: { left: number; top: number; width: number; height: number },
    config: Pick<SliderConfig, 'min' | 'max'>,
    rtl: boolean,
    orientation: Orientation,
) {
    let ratio: number
    if (orientation === 'vertical') ratio = rect.height ? (rect.top + rect.height - point.y) / rect.height : 0
    else {
        ratio = rect.width ? (point.x - rect.left) / rect.width : 0
        if (rtl) ratio = 1 - ratio
    }
    return config.min + clamp(ratio, 0, 1) * (config.max - config.min)
}

/** The thumb a press on the track should move: the closest one. When thumbs overlap, the one that can move that way. */
export function closestThumb(values: readonly number[], value: number) {
    let best = 0
    values.forEach((v, i) => {
        const distance = Math.abs(v - value)
        const bestDistance = Math.abs(values[best] - value)
        if (distance < bestDistance || (distance === bestDistance && value > v)) best = i
    })
    return best
}

export const percentOf = (value: number, { min, max }: Pick<SliderConfig, 'min' | 'max'>) => (max > min ? ((value - min) / (max - min)) * 100 : 0)

/** Inline position styles for a thumb, and the filled range between the first and last thumb (or from min). */
export function thumbStyle(percent: number, rtl: boolean, orientation: Orientation): Record<string, string> {
    if (orientation === 'vertical') return { position: 'absolute', bottom: `${percent}%`, transform: 'translateY(50%)' }
    return rtl
        ? { position: 'absolute', right: `${percent}%`, transform: 'translateX(50%)' }
        : { position: 'absolute', left: `${percent}%`, transform: 'translateX(-50%)' }
}

export function rangeStyle(values: readonly number[], config: Pick<SliderConfig, 'min' | 'max'>, rtl: boolean, orientation: Orientation): Record<string, string> {
    const start = values.length > 1 ? percentOf(values[0], config) : 0
    const end = percentOf(values[values.length - 1] ?? config.min, config)
    if (orientation === 'vertical') return { position: 'absolute', bottom: `${start}%`, top: `${100 - end}%` }
    return { position: 'absolute', [rtl ? 'right' : 'left']: `${start}%`, [rtl ? 'left' : 'right']: `${100 - end}%` }
}

export const isRtl = (el: Element | null) => !!el && getComputedStyle(el).direction === 'rtl'

// Bundlers replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

export function warnIfUnnamed(root: HTMLElement | null, labelId: string) {
    try {
        if (process.env.NODE_ENV === 'production') return
    } catch {
        return
    }
    if (!root) return
    const thumbs = root.querySelectorAll<HTMLElement>('[role="slider"]')
    // The Label part may have mounted without the root re-rendering yet: look for it too
    const labelled = thumbs.length === 1 && Array.from(root.querySelectorAll('[id]')).some((el) => el.id === labelId)
    thumbs.forEach((thumb, i) => {
        if (!labelled && !thumb.getAttribute('aria-label')?.trim() && !thumb.getAttribute('aria-labelledby')) {
            console.warn(`Slider thumb ${i} has no accessible name. Use <Slider.Label> for a single thumb, or aria-label on each thumb ("Minimum price").`)
        }
    })
}
