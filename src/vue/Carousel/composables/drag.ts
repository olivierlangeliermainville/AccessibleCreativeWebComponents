import { onBeforeUnmount } from 'vue'
import { SETTLE } from '../../../components/Carousel/defaults'
import type { ResolvedDrag } from '../../../components/Carousel/options'
import type { Direction } from '../../../components/Carousel/types'
import { clamp } from '../../shared'
import type { Motion } from './motion'

type Box<T> = { current: T }

// A release faster than this (slides per second) is a glitch in the pointer timestamps, not a flick
const MAX_RELEASE_SPEED = 30

type DragArgs = {
    motion: Motion
    settings: () => ResolvedDrag
    infinite: () => boolean
    maxPosition: () => number
    setDragging: (dragging: boolean) => void
    // Told which way the user pushed when letting go. Returns nothing: it decides itself whether to steer.
    onTurn: (direction: Direction) => void
    // What a release hands to a running glide instead of snapping to a slide
    glide: {
        handoff: () => boolean // autoplay is gliding and not paused by the user
        velocity: Box<number>
        afterRelease: Box<boolean>
        setHovered: (hovered: boolean) => void
    }
}

export function useDrag({ motion, settings, infinite, maxPosition, setDragging, onTurn, glide }: DragArgs) {
    const { drawn, springVelocity, stopSpring, animateTo, paint } = motion
    let dragStart = 0 // drawn position when the drag began
    let dragFrame: number | null = null

    onBeforeUnmount(() => {
        if (dragFrame !== null) cancelAnimationFrame(dragFrame)
    })

    const startDrag = () => {
        stopSpring() // grab the carousel, even mid-flight
        dragStart = drawn.current
        springVelocity.current = 0
        setDragging(true)
    }

    const moveDrag = (slides: number) => {
        const next = dragStart - slides
        drawn.current = infinite() ? next : clamp(next, 0, maxPosition())
        // At most one paint per frame, however fast the pointer reports
        if (dragFrame === null) {
            dragFrame = requestAnimationFrame(() => {
                dragFrame = null
                paint()
            })
        }
    }

    const releaseDrag = (velocity: number) => {
        const { momentum, reach, maxSlides, friction, settle, minDuration, maxDuration } = settings()
        setDragging(false)
        if (dragFrame !== null) {
            cancelAnimationFrame(dragFrame)
            dragFrame = null
        }

        const releaseVelocity = momentum ? clamp(velocity, -MAX_RELEASE_SPEED, MAX_RELEASE_SPEED) : 0
        const draggedSlides = drawn.current - dragStart

        // The way the user pushed: the release velocity, or how far they dragged if there is none.
        // Tiny nudges don't count.
        const pushed = releaseVelocity !== 0 ? releaseVelocity : draggedSlides
        if (Math.abs(pushed) > 0.05) onTurn(pushed > 0 ? 'forward' : 'backward')

        // Glide mode aims for `speed` instead of snapping to a slide: carry the release velocity into
        // the glide, and clear the hover pause (the mouse is still over the carousel). Only the
        // button or keyboard focus keeps it paused.
        if (glide.handoff()) {
            glide.velocity.current = releaseVelocity
            glide.afterRelease.current = true
            glide.setHovered(false)
            return
        }

        const startSlide = Math.round(dragStart)
        const flickSlides = clamp(releaseVelocity * reach, -maxSlides, maxSlides)

        let target = Math.round(drawn.current + flickSlides)

        // Ending on the starting slide still moves one if there was a clear flick or a drag past 20%.
        // A flick wins over the drag direction.
        if (target === startSlide) {
            if (Math.abs(flickSlides) > 0.1) target = startSlide + Math.sign(flickSlides)
            else if (Math.abs(draggedSlides) > 0.2) target = startSlide + Math.sign(draggedSlides)
        }
        if (!infinite()) target = clamp(target, 0, maxPosition())

        // A flick sets its own duration: the spring settles at the speed it was thrown
        const distance = Math.abs(target - drawn.current)
        const flickSpeed = Math.abs(releaseVelocity)
        const movingToward = Math.sign(target - drawn.current) === Math.sign(releaseVelocity)

        let ms = settle
        if (momentum && movingToward && flickSpeed > 0.5 && distance > 0) {
            const flickMs = (SETTLE * distance * 1000) / flickSpeed / friction
            ms = clamp(flickMs, minDuration, maxDuration)
        }

        animateTo(target, releaseVelocity, ms)
    }

    return { startDrag, moveDrag, releaseDrag }
}
