// Pointer position. Framework-neutral, shared by the React and Vue builds.

export type Range = [from: number, to: number]

/**
 * How positions are reported:
 * - 'pixels': pixels from the box's top-left corner
 * - 'center': -1 to 1 on each axis, 0 at the centre (-1 is left and top, 1 is right and bottom)
 * - [from, to]: the left/top edge maps to `from`, the right/bottom edge to `to`, on both axes
 * - { x: [from, to], y: [from, to] }: a range per axis, e.g. y: [1, -1] to put +1 at the top
 */
export type PointerUnit = 'pixels' | 'center' | Range | { x: Range; y: Range }

export type PointerPosition = {
    x: number
    y: number
    inside: boolean // whether the pointer is over the box
}

export type PointerOptions = {
    element?: HTMLElement // measure against this element's box (default: the viewport)
    unit?: PointerUnit // default 'pixels'
    clamp?: boolean // keep values at the box's edges when the pointer is outside it (default true)
}

const lerp = ([from, to]: Range, fraction: number) => from + (to - from) * fraction

/**
 * Calls `onChange` with the pointer's position (mouse, pen or touch), at most once per frame.
 * The pointer is followed across the whole page, even with `element`, so effects keep
 * moving when it leaves the box. Returns a function that stops listening.
 *
 * React: `useEffect(() => watchPointer(setPosition, { element: ref.current!, unit: 'center' }), [])`
 * Vue: `onMounted(() => { stop = watchPointer((p) => (position.value = p), options) })`
 * and `onBeforeUnmount(() => stop())`
 */
export function watchPointer(
    onChange: (position: PointerPosition) => void,
    { element, unit = 'pixels', clamp = true }: PointerOptions = {},
) {
    let frame: number | null = null
    let clientX = 0
    let clientY = 0

    const report = () => {
        frame = null
        const box = element?.getBoundingClientRect() ?? {
            left: 0,
            top: 0,
            width: window.innerWidth,
            height: window.innerHeight,
        }

        let px = clientX - box.left
        let py = clientY - box.top
        const inside = px >= 0 && py >= 0 && px <= box.width && py <= box.height
        if (clamp) {
            px = Math.min(Math.max(px, 0), box.width)
            py = Math.min(Math.max(py, 0), box.height)
        }

        if (unit === 'pixels') return onChange({ x: px, y: py, inside })

        // A box with no size (hidden element) would divide by zero: treat it as the centre
        const fx = box.width ? px / box.width : 0.5
        const fy = box.height ? py / box.height : 0.5
        const ranges =
            unit === 'center' ? { x: [-1, 1] as Range, y: [-1, 1] as Range }
            : Array.isArray(unit) ? { x: unit, y: unit }
            : unit

        onChange({ x: lerp(ranges.x, fx), y: lerp(ranges.y, fy), inside })
    }

    const move = (event: PointerEvent) => {
        clientX = event.clientX
        clientY = event.clientY
        frame ??= requestAnimationFrame(report)
    }

    window.addEventListener('pointermove', move, { passive: true })
    return () => {
        window.removeEventListener('pointermove', move)
        if (frame !== null) cancelAnimationFrame(frame)
    }
}
