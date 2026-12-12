import { onBeforeUnmount } from 'vue'
import { SETTLE } from '../../../components/Carousel/defaults'
import type { DrawSlide } from '../../../components/Carousel/internal'
import { clamp } from '../../shared'

type MotionOptions = {
    infinite: () => boolean
    maxPosition: () => number
    duration: () => number // ms Prev/Next take to settle
    reduced: () => boolean
    setSettled: (slide: number) => void
    setHasMoved: (hasMoved: boolean) => void
    onFrame: (drawnPosition: number) => void // told the drawn position on every paint
}

// The moving part: where the slides are drawn, and the spring that moves them between slides.
// Per-frame values live in plain objects, not Vue refs, so moving never triggers a re-render.
export function useMotion({ infinite, maxPosition, duration, reduced, setSettled, setHasMoved, onFrame }: MotionOptions) {
    const drawn = { current: 0 } // drawn position in slides (fractional): the source of truth while moving

    // --- Painting -------------------------------------------------------------------

    // Slides register a draw function. paint() calls each one with the drawn position, and the
    // slide writes its own transform to the DOM, which keeps Vue out of the per-frame work.
    const drawers = new Set<DrawSlide>()
    const registerSlide = (draw: DrawSlide) => {
        drawers.add(draw)
        return () => {
            drawers.delete(draw)
        }
    }

    const currentPosition = () => (infinite() ? drawn.current : clamp(drawn.current, 0, maxPosition()))

    // `force` redraws every slide, including the far-off ones that are normally skipped
    const paint = (force = false) => {
        const drawnPosition = currentPosition()
        drawers.forEach((draw) => draw(drawnPosition, force))
        onFrame(drawnPosition)
    }

    // --- Spring ---------------------------------------------------------------------

    const target = { current: 0 }                      // slide the spring is heading to (glide keeps it in sync)
    const springVelocity = { current: 0 }              // slides per second
    const springFrame = { current: null as number | null } // set while the spring is running

    const stopSpring = () => {
        if (springFrame.current !== null) {
            cancelAnimationFrame(springFrame.current)
            springFrame.current = null
        }
    }
    onBeforeUnmount(stopSpring)

    // Springs the drawn position to `to`, starting with the velocity it is given
    const animateTo = (to: number, velocity = 0, ms = duration()) => {
        stopSpring()
        target.current = to
        setSettled(to)
        setHasMoved(true)

        if (reduced() || ms <= 0) {
            drawn.current = to
            springVelocity.current = 0
            paint()
            return
        }

        // Critically damped: settles in about `ms` without wobble
        const omega = SETTLE / (ms / 1000)
        const distance = to - drawn.current
        const direction = Math.sign(distance)
        const maxSpeed = omega * Math.abs(distance)
        springVelocity.current =
            velocity * direction > 0 ? Math.min(Math.abs(velocity), maxSpeed) * direction : 0
        let lastTime = performance.now()

        const tick = (now: number) => {
            let remainingSeconds = Math.min((now - lastTime) / 1000, 1 / 20)
            lastTime = now
            // Small fixed steps keep the spring stable even when a frame is slow
            while (remainingSeconds > 0) {
                const stepSeconds = Math.min(remainingSeconds, 1 / 120)
                const acceleration = -omega * omega * (drawn.current - to) - 2 * omega * springVelocity.current
                springVelocity.current += acceleration * stepSeconds
                drawn.current += springVelocity.current * stepSeconds
                remainingSeconds -= stepSeconds
            }

            const done = Math.abs(drawn.current - to) < 0.0005 && Math.abs(springVelocity.current) < 0.01
            if (done) {
                drawn.current = to
                springVelocity.current = 0
                springFrame.current = null
            }
            paint()
            if (!done) springFrame.current = requestAnimationFrame(tick)
        }
        springFrame.current = requestAnimationFrame(tick)
    }

    // Builds on the slide we are heading to, so fast clicks add up.
    // Prev/Next never call this when they can't move.
    const goBy = (steps: number) => {
        const max = maxPosition()
        const base = infinite() ? target.current : Math.min(target.current, max)
        animateTo(infinite() ? base + steps : clamp(base + steps, 0, max), springVelocity.current)
    }

    return {
        drawn,
        target,
        springVelocity,
        springFrame,
        registerSlide,
        currentPosition,
        paint,
        stopSpring,
        animateTo,
        goBy,
    }
}

export type Motion = ReturnType<typeof useMotion>
