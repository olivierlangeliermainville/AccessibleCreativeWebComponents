import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'
import type { Direction, MotionFrame } from '../../../components/Carousel/types'

// The carousel's links to the page around it: reduced motion, visibility, scroll, and the
// per-frame readout. Everything that touches window starts in onMounted, so none of it runs on the server.

// Reads the system "reduce motion" setting. "No preference" on the server and before mount.
export function useSystemReducedMotion() {
    const reduced = ref(false)
    let query: MediaQueryList | undefined
    const update = () => {
        reduced.value = !!query?.matches
    }

    onMounted(() => {
        if (typeof window.matchMedia !== 'function') return
        query = window.matchMedia('(prefers-reduced-motion: reduce)')
        update()
        query.addEventListener?.('change', update)
    })
    onBeforeUnmount(() => query?.removeEventListener?.('change', update))

    return reduced
}

// Whether `element` is scrolled into view. Always true while disabled.
export function useOnScreen(element: Ref<Element | null>, enabled: () => boolean) {
    const onScreen = ref(true) // assumed visible until the observer says otherwise

    onMounted(() => {
        watch(
            enabled,
            (isEnabled, _, onCleanup) => {
                const node = element.value
                if (!isEnabled || !node || typeof IntersectionObserver === 'undefined') return

                const observer = new IntersectionObserver(
                    ([entry]) => {
                        onScreen.value = entry.isIntersecting
                    },
                    { threshold: 0 },
                )
                observer.observe(node)
                onCleanup(() => observer.disconnect())
            },
            { immediate: true },
        )
    })

    return () => !enabled() || onScreen.value
}

const SCROLL_THRESHOLD = 10 // px of scrolling that counts: smaller movements are ignored

// Calls `onTurn` when the page starts scrolling the other way: down is forward, up is backward
// (flipped by `inverse`). It only listens while `enabled`, so a carousel that isn't steered by
// scroll adds no scroll listener to the page.
export function useScrollSteer(enabled: () => boolean, inverse: () => boolean, onTurn: (direction: Direction) => void) {
    onMounted(() => {
        watch(
            [enabled, inverse],
            ([isEnabled, isInverse], _, onCleanup) => {
                if (!isEnabled) return

                let lastY = window.scrollY
                let lastDirection: Direction | null = null

                const onScroll = () => {
                    const delta = window.scrollY - lastY
                    if (Math.abs(delta) <= SCROLL_THRESHOLD) return
                    lastY = window.scrollY

                    const direction: Direction = delta > 0 !== isInverse ? 'forward' : 'backward'
                    if (direction === lastDirection) return // only turns count, so a drag's say isn't overruled
                    lastDirection = direction
                    onTurn(direction)
                }

                window.addEventListener('scroll', onScroll, { passive: true })
                onCleanup(() => window.removeEventListener('scroll', onScroll))
            },
            { immediate: true },
        )
    })
}

// Measures position and velocity on every painted frame, tells subscribers, and optionally
// writes --carousel-position and --carousel-velocity on the carousel.
export function useMotionReadout(section: Ref<HTMLElement | null>, cssVariables: () => boolean) {
    const listeners = new Set<(frame: MotionFrame) => void>()
    let frame: MotionFrame = { position: 0, velocity: 0, direction: 0 }
    let last = { position: 0, time: 0 }
    let idleTimer: ReturnType<typeof setTimeout> | undefined

    onBeforeUnmount(() => clearTimeout(idleTimer))

    const publish = (next: MotionFrame) => {
        frame = next
        listeners.forEach((listener) => listener(next))
        const node = section.value
        if (cssVariables() && node) {
            node.style.setProperty('--carousel-position', next.position.toFixed(3))
            node.style.setProperty('--carousel-velocity', next.velocity.toFixed(3))
        }
    }

    const onFrame = (position: number) => {
        const previous = last
        if (position === previous.position) return // nothing moved: not a real frame
        const now = performance.now()
        const seconds = (now - previous.time) / 1000
        last = { position, time: now }
        if (seconds <= 0) return

        const measured = (position - previous.position) / seconds
        const velocity = frame.velocity + (measured - frame.velocity) * 0.25 // smoothed
        const direction = Math.abs(velocity) < 0.02 ? 0 : velocity > 0 ? 1 : -1
        publish({ position, velocity, direction })

        clearTimeout(idleTimer) // frames stop when the motion stops, so a timer reports it
        idleTimer = setTimeout(() => publish({ position, velocity: 0, direction: 0 }), 120)
    }

    const subscribeFrame = (listener: (frame: MotionFrame) => void) => {
        listeners.add(listener)
        return () => {
            listeners.delete(listener)
        }
    }

    return { onFrame, subscribeFrame }
}
