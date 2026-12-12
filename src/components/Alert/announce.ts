// Framework-neutral live-region code, shared by the React and Vue builds

export type Politeness = 'polite' | 'assertive'

// How long after mounting an Alert its content appears. Screen readers watch live regions that
// already exist; content that arrives in the same moment as its region is often missed
export const MOUNT_DELAY = 100

// Hidden visually, still read by screen readers
const hidden: Partial<CSSStyleDeclaration> = {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    border: '0',
}

const regions: Partial<Record<Politeness, HTMLElement>> = {}
const timers: Partial<Record<Politeness, ReturnType<typeof setTimeout>[]>> = {}

function region(politeness: Politeness) {
    const existing = regions[politeness]
    if (existing?.isConnected) return existing
    const el = document.createElement('div')
    el.setAttribute('role', politeness === 'assertive' ? 'alert' : 'status')
    el.setAttribute('aria-live', politeness)
    el.setAttribute('aria-atomic', 'true')
    el.setAttribute('data-announcer', politeness)
    Object.assign(el.style, hidden)
    document.body.append(el)
    regions[politeness] = el
    return el
}

export type AnnounceOptions = {
    // polite (default) waits for the screen reader to finish; assertive interrupts. Keep assertive for errors
    politeness?: Politeness
    // Clears the text after this many ms, so it isn't found later when reading the page. 0 keeps it
    clearAfter?: number
}

/**
 * Has screen readers read `message` without showing anything: "Added to cart", "3 results".
 * Saying the same message twice reads it twice.
 */
export function announce(message: string, { politeness = 'polite', clearAfter = 7000 }: AnnounceOptions = {}) {
    if (typeof document === 'undefined') return
    const el = region(politeness)
    timers[politeness]?.forEach(clearTimeout)
    // Empty first, then set: a region whose text doesn't change announces nothing
    el.textContent = ''
    const set = setTimeout(() => {
        el.textContent = message
    }, MOUNT_DELAY)
    const clear = clearAfter > 0 ? setTimeout(() => (el.textContent = ''), MOUNT_DELAY + clearAfter) : undefined
    timers[politeness] = clear ? [set, clear] : [set]
}

// The shared regions, for tests: removes them so each test starts clean
export function resetAnnouncer() {
    for (const politeness of ['polite', 'assertive'] as const) {
        timers[politeness]?.forEach(clearTimeout)
        regions[politeness]?.remove()
        delete regions[politeness]
    }
}
