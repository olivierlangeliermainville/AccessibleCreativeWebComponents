import { onMounted, watch } from 'vue'
import type { Sign } from '../../../components/Carousel/internal'
import type { ResolvedAutoPlay } from '../../../components/Carousel/options'
import type { Motion } from './motion'

type AutoPlayArgs = {
    motion: Motion
    settings: () => ResolvedAutoPlay
    running: () => boolean   // autoplay should be moving right now
    canRun: () => boolean    // autoplay is on and nobody is dragging
    direction: () => Sign    // which way it is heading
    settled: () => number    // a move of any kind restarts the step wait
    setSettled: (slide: number) => void
}

export function useAutoPlay({ motion, settings, running, canRun, direction, settled, setSettled }: AutoPlayArgs) {
    const { goBy, drawn, target, springFrame, paint } = motion

    // Glide velocity lives outside the watchers so it survives their restarts
    const glideVelocity = { current: 0 }
    const afterRelease = { current: false } // a drag release can use its own ease

    // Watchers start once mounted: animation loops never run on the server.
    // Each source is a primitive, so a new autoPlay object with the same values restarts nothing.
    onMounted(() => {
        // Step mode: wait `interval` ms, then spring one slide the way autoplay is heading.
        // `settled` is a source, so any move (including a manual one) restarts the wait.
        watch(
            [running, () => settings().interval, () => settings().speed, settled],
            ([isRunning, interval, speed], _, onCleanup) => {
                if (!isRunning || speed) return

                let frame = 0
                let lastTime = performance.now()
                let elapsedMs = 0 // since the last step

                const tick = (now: number) => {
                    // Clamped to 0..50 ms: no jump after a hidden tab, and the first frame's timestamp
                    // can be slightly earlier than the performance.now() above
                    elapsedMs += Math.max(0, Math.min(now - lastTime, 50))
                    lastTime = now

                    if (elapsedMs >= interval) {
                        elapsedMs = 0
                        goBy(direction())
                    }
                    frame = requestAnimationFrame(tick)
                }

                frame = requestAnimationFrame(tick)
                onCleanup(() => cancelAnimationFrame(frame))
            },
            { immediate: true, flush: 'post' },
        )

        // Glide mode: every frame, move by glideVelocity (slides per second).
        // The watcher restarts whenever the goal changes (resume, pause, turning round, drag release)
        // and eases from the current velocity to `speed` in the current direction (running) or 0 (paused).
        watch(
            [
                running,
                canRun,
                () => settings().speed,
                direction,
                () => settings().ease.pause.duration,
                () => settings().ease.release.duration,
                () => settings().ease.reverse.duration,
            ],
            ([isRunning, isAllowed, speed, sign, pauseMs, releaseMs, reverseMs], _, onCleanup) => {
                if (!speed || !isAllowed) {
                    glideVelocity.current = 0 // not gliding, or a drag has taken over
                    return
                }
                const easings = settings().ease
                const goalVelocity = isRunning ? speed * sign : 0
                // Opposite signs only: a velocity of 0 (resuming, or released without momentum) is not a reversal
                const reversing = goalVelocity * glideVelocity.current < 0
                const ease = afterRelease.current
                    ? { duration: releaseMs, easing: easings.release.easing }
                    : reversing
                    ? { duration: reverseMs, easing: easings.reverse.easing }
                    : { duration: pauseMs, easing: easings.pause.easing }
                afterRelease.current = false
                if (goalVelocity === 0 && glideVelocity.current === 0) return // already still

                let fromVelocity = glideVelocity.current // rest, a flick, or the middle of an earlier ease
                let easeElapsedMs = 0
                let frame = 0
                let lastTime = performance.now()

                const tick = (now: number) => {
                    // Same clamp as the step loop
                    const deltaMs = Math.max(0, Math.min(now - lastTime, 50))
                    lastTime = now

                    if (springFrame.current !== null) {
                        // A spring owns the position until it ends at rest (a Prev/Next press, or a drag
                        // release in step mode), so the ease starts over from zero afterwards
                        glideVelocity.current = 0
                        fromVelocity = 0
                        easeElapsedMs = 0
                    } else {
                        // Zero duration means no easing. At progress 1 it lands exactly on the goal, so a curve
                        // that ends at 0.9999 can't leave a paused carousel creeping forever.
                        easeElapsedMs += deltaMs
                        const progress = ease.duration > 0 ? Math.min(easeElapsedMs / ease.duration, 1) : 1
                        glideVelocity.current =
                            progress >= 1
                                ? goalVelocity
                                : fromVelocity + (goalVelocity - fromVelocity) * ease.easing(progress)

                        if (glideVelocity.current !== 0) {
                            drawn.current += (glideVelocity.current * deltaMs) / 1000
                            const slide = Math.round(drawn.current)
                            if (slide !== target.current) {
                                target.current = slide // keeps a later Prev/Next building from where we are
                                setSettled(slide)      // once per slide: this is what assistive tech follows
                            }
                            paint()
                        }
                    }

                    // Eased all the way to a stop: no more frames until it is resumed
                    if (goalVelocity === 0 && glideVelocity.current === 0) return
                    frame = requestAnimationFrame(tick)
                }

                frame = requestAnimationFrame(tick)
                onCleanup(() => cancelAnimationFrame(frame))
            },
            { immediate: true, flush: 'post' },
        )
    })

    return { glideVelocity, afterRelease }
}
