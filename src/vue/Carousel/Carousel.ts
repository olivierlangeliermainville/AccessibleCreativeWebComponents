import {
    computed,
    defineComponent,
    h,
    onMounted,
    onUpdated,
    provide,
    ref,
    watch,
    type ExtractPublicPropTypes,
    type PropType,
    type VNodeArrayChildren,
} from 'vue'
import type {
    AutoPlayOptions,
    CarouselLabels,
    CarouselType,
    Direction,
    DragOptions,
} from '../../components/Carousel/types'
import { toDirection, toSign, type Sign } from '../../components/Carousel/internal'
import { defaultLabels } from '../../components/Carousel/defaults'
import { resolveAutoPlay, resolveDrag } from '../../components/Carousel/options'
import { flattenVNodes, mod, visuallyHidden } from '../shared'
import { CarouselKey, type CarouselContext } from './context'
import { useMotion } from './composables/motion'
import { useAutoPlay } from './composables/autoPlay'
import { useDrag } from './composables/drag'
import { useMotionReadout, useOnScreen, useScrollSteer, useSystemReducedMotion } from './composables/environment'
import { CarouselTrack } from './CarouselTrack'
import { CarouselPrev, CarouselNext, CarouselPlayPause } from './CarouselControls'
import { CarouselDots } from './CarouselDots'

const carouselProps = {
    // 'infinite' loops. Autoplay needs it: a carousel with ends has nowhere to keep going.
    type: { type: String as PropType<CarouselType>, default: 'default' },
    gap: { type: Number, default: 0 },           // px between slides
    duration: { type: Number, default: 300 },    // ms Prev and Next take to settle
    // Omit to follow the system setting. `default: undefined` keeps "not given" apart from false.
    reducedMotion: { type: Boolean, default: undefined },
    drag: { type: [Boolean, Object] as PropType<boolean | DragOptions>, default: false },
    autoPlay: { type: [Boolean, Object] as PropType<boolean | AutoPlayOptions>, default: false },
    labels: Object as PropType<Partial<CarouselLabels>>,
    // Write --carousel-position and --carousel-velocity on the carousel while it moves
    cssVariables: Boolean,
} as const

/**
 * The props <Carousel> takes. Give it a name for screen readers too: `aria-label` or
 * `aria-labelledby`, which land on the <section>.
 */
export type CarouselProps = ExtractPublicPropTypes<typeof carouselProps>

// Children of a vnode: an element's array, or a component's default slot
function childrenOf(node: { children: unknown }): VNodeArrayChildren | undefined {
    const { children } = node
    if (Array.isArray(children)) return children
    if (children && typeof children === 'object' && typeof (children as { default?: unknown }).default === 'function') {
        try {
            return (children as { default: () => VNodeArrayChildren }).default()
        } catch {
            // A scoped slot that needs props we can't give it. The Track is never inside one.
            return undefined
        }
    }
    return undefined
}

// The carousel's own controls never hold the Track, and their slots expect props (PlayPause, Dots)
const controls: unknown[] = [CarouselPrev, CarouselNext, CarouselPlayPause, CarouselDots]

// How many slides the Track holds, found before it renders, so the server and the first render
// already know (labels "1 of 3", dots, Prev/Next). After mount the Track reports it itself.
function countSlides(nodes: VNodeArrayChildren | undefined): number {
    for (const node of flattenVNodes(nodes)) {
        if (node.type === CarouselTrack) return flattenVNodes(childrenOf(node)).length
        if (node.type === Carousel || controls.includes(node.type)) continue // a nested carousel's Track is not ours
        const count = countSlides(childrenOf(node))
        if (count > 0) return count
    }
    return 0
}

export const Carousel = defineComponent({
    name: 'Carousel',
    props: carouselProps,
    emits: {
        slideChange: (index: number) => typeof index === 'number',       // the first visible slide changed (0-based)
        playingChange: (playing: boolean) => typeof playing === 'boolean', // the user paused or resumed autoplay
        dragChange: (dragging: boolean) => typeof dragging === 'boolean',  // a drag started or ended
    },
    setup(props, { slots, emit }) {
        // --- Options --------------------------------------------------------------------

        const dragSettings = computed(() => resolveDrag(props.drag, props.duration))
        const autoPlaySettings = computed(() => resolveAutoPlay(props.autoPlay))
        const steer = () => autoPlaySettings.value.steer
        const pauseOn = () => autoPlaySettings.value.pauseOn
        const labels = computed<CarouselLabels>(() => ({ ...defaultLabels, ...props.labels }))

        // --- State ----------------------------------------------------------------------

        // Refs hold what changes rarely and what renders read. The drawn position changes every
        // frame, so it lives in a plain object inside useMotion and is written to the DOM by paint().
        const settled = ref(0)                    // slide we are on or heading to
        const trackCount = ref<number | null>(null) // reported by the Track once mounted
        let slotCount = 0                         // counted from the slot until then
        const visibleCount = ref(1)               // whole slides that fit in the track
        const dragging = ref(false)
        const hasMoved = ref(false)               // false until the first move: nothing is announced on load
        const playing = ref(true)                 // the user's choice: play/pause button or keyboard focus
        const hovered = ref(false)                // temporary pause while the mouse is over the carousel
        // Where autoplay is heading. It starts as the option, and whichever of scroll, drag or
        // buttons acts last changes it.
        const direction = ref<Direction>(autoPlaySettings.value.direction)

        const systemReduced = useSystemReducedMotion()
        const reduced = computed(() => props.reducedMotion ?? systemReduced.value)
        const sectionRef = ref<HTMLElement | null>(null)

        // Plain functions rather than computeds: before mount they depend on slotCount, which is not reactive
        const slideCount = () => trackCount.value ?? slotCount
        const infinite = () => props.type === 'infinite' && slideCount() > 1
        // Infinite mode can always move; default mode only when the slides overflow
        const scrollable = () => infinite() || slideCount() > visibleCount.value
        const maxPosition = () => Math.max(0, slideCount() - visibleCount.value)

        // Default mode stops at the last slide; a resize can't leave us past it
        const settledPosition = () => (infinite() ? settled.value : Math.min(settled.value, maxPosition()))
        const activeIndex = () => (slideCount() > 0 ? mod(settledPosition(), slideCount()) : 0)
        const canPrev = () => scrollable() && (infinite() || settledPosition() > 0)
        const canNext = () => scrollable() && (infinite() || settledPosition() < maxPosition())

        const setSettled = (slide: number) => {
            settled.value = slide
        }

        // --- Motion ---------------------------------------------------------------------

        const { onFrame, subscribeFrame } = useMotionReadout(sectionRef, () => props.cssVariables)
        const motion = useMotion({
            infinite,
            maxPosition,
            duration: () => props.duration,
            reduced: () => reduced.value,
            setSettled,
            setHasMoved: (moved) => {
                hasMoved.value = moved
            },
            onFrame,
        })

        // After every render (the slides have mounted and registered by then): put each slide in place
        onMounted(() => motion.paint(true))
        onUpdated(() => motion.paint(true))

        // --- Autoplay -------------------------------------------------------------------

        const onScreen = useOnScreen(sectionRef, () => pauseOn().offScreen && autoPlaySettings.value.enabled)

        // autoPlayOn:  autoplay is on and allowed to move
        // canRun:      ...and nobody is dragging (a drag takes over instantly)
        // autoPlaying: ...and the user hasn't paused it (button or keyboard focus)
        // running:     ...and not held by hover or by being scrolled out of view (glide mode eases into these)
        const autoPlayOn = () => autoPlaySettings.value.enabled && infinite()
        const canRun = () => autoPlayOn() && !dragging.value
        const autoPlaying = () => canRun() && playing.value
        const running = () => autoPlaying() && !hovered.value && onScreen()

        // Reduced motion keeps autoplay but never glides: it steps every `interval`, and each step
        // jumps because the spring is skipped (see useMotion)
        const autoPlayMode = computed(() =>
            reduced.value ? { ...autoPlaySettings.value, speed: undefined } : autoPlaySettings.value,
        )

        const setDirection = (next: Direction) => {
            direction.value = next
        }

        useScrollSteer(() => autoPlayOn() && steer().scroll, () => steer().scrollInverse, setDirection)

        const { glideVelocity, afterRelease } = useAutoPlay({
            motion,
            settings: () => autoPlayMode.value,
            running,
            canRun,
            direction: () => toSign(direction.value),
            settled: () => settled.value,
            setSettled,
        })

        // --- Drag -----------------------------------------------------------------------

        const { startDrag, moveDrag, releaseDrag } = useDrag({
            motion,
            settings: () => dragSettings.value,
            infinite,
            maxPosition,
            setDragging: (value) => {
                dragging.value = value
            },
            onTurn: (turn) => {
                if (autoPlayOn() && steer().drag) setDirection(turn)
            },
            glide: {
                handoff: () => !!autoPlayMode.value.speed && autoPlayOn() && playing.value,
                velocity: glideVelocity,
                afterRelease,
                setHovered: (value) => {
                    hovered.value = value
                },
            },
        })

        // --- What the parts and the public composables can do ----------------------------

        // What Prev and Next do. Steering is part of it, so a press turns autoplay if that is switched on.
        const step = (sign: Sign) => {
            if (sign === 1 ? !canNext() : !canPrev()) return
            motion.goBy(sign)
            if (autoPlayOn() && steer().buttons) setDirection(toDirection(sign))
        }

        const goTo = (index: number) => {
            const count = slideCount()
            // In infinite mode, take the shorter way round
            const steps = infinite()
                ? mod(index - activeIndex() + count / 2, count) - count / 2
                : index - settledPosition()
            if (steps !== 0) motion.goBy(steps)
        }

        // Getters, so whatever reads them (a part's render, a computed) tracks the state behind them
        const context: CarouselContext = {
            get type() { return props.type },
            get gap() { return props.gap },
            get labels() { return labels.value },
            get slideCount() { return slideCount() },
            get visibleCount() { return visibleCount.value },
            get settledPosition() { return settledPosition() },
            get activeIndex() { return activeIndex() },
            get direction() { return direction.value },
            get playing() { return playing.value },
            get dragging() { return dragging.value },
            get draggable() { return dragSettings.value.draggable && scrollable() },
            get autoPlayable() { return autoPlaySettings.value.enabled },
            get canPrev() { return canPrev() },
            get canNext() { return canNext() },
            step,
            goTo,
            setPlaying: (value) => {
                playing.value = value
            },
            startDrag,
            moveDrag,
            releaseDrag,
            registerSlide: motion.registerSlide,
            subscribeFrame,
            setSlideCount: (count) => {
                trackCount.value = count
            },
            setVisibleCount: (count) => {
                visibleCount.value = count
            },
            currentPosition: motion.currentPosition,
        }
        provide(CarouselKey, context)

        // --- What the carousel tells its users --------------------------------------------

        watch(activeIndex, (index) => emit('slideChange', index))
        watch(playing, (value) => emit('playingChange', value))
        watch(dragging, (value) => emit('dragChange', value))

        return () => {
            const children = slots.default?.()
            if (trackCount.value === null) slotCount = countSlides(children)

            // Announced after Prev/Next or a drag, because focus stays on the button. It reads the settled
            // position, so it speaks once per move. Silent while autoplay is on, including while hover or
            // scrolling out of view holds it, or it would announce a slide every time the carousel scrolled away.
            const count = slideCount()
            const firstShown = activeIndex() + 1
            const lastShown =
                visibleCount.value >= count ? firstShown : mod(settledPosition() + visibleCount.value - 1, count) + 1
            const status =
                hasMoved.value && !dragging.value && !autoPlaying()
                    ? labels.value.status(firstShown, lastShown, count)
                    : ''

            // Your own listeners are merged with these, not replaced
            return h(
                'section',
                {
                    ref: sectionRef,
                    'aria-roledescription': 'carousel',
                    onPointerenter: (event: PointerEvent) => {
                        // Mouse only: touch has no "leave", so it would stay paused
                        if (pauseOn().hover && event.pointerType === 'mouse') hovered.value = true
                    },
                    onPointerleave: () => {
                        hovered.value = false
                    },
                    onFocusin: (event: FocusEvent) => {
                        // Keyboard focus pauses until the user presses play. Not for mouse clicks,
                        // or clicking the pause button would un-pause itself.
                        const target = event.target as HTMLElement | null
                        if (pauseOn().focus && target?.matches?.(':focus-visible')) playing.value = false
                    },
                },
                [
                    children,
                    h('div', { role: 'status', 'aria-atomic': 'true', style: visuallyHidden }, status),
                ],
            )
        }
    },
})
