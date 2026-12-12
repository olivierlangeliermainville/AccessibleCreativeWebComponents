import { cloneVNode, defineComponent, h, onBeforeUnmount, onMounted, onUpdated, provide, ref, watch } from 'vue'
import { flattenVNodes, mod } from '../shared'
import { SlideScopeKey, useCarousel } from './context'

// Gives one slide its place in the ring. Each real slide and each copy gets its own.
const SlideScopeProvider = defineComponent({
    name: 'CarouselSlideScope',
    props: {
        ringIndex: { type: Number, required: true },
        ringSize: { type: Number, required: true },
        slideIndex: { type: Number, required: true },
        slideCount: { type: Number, required: true },
        isClone: { type: Boolean, required: true },
    },
    setup(props, { slots }) {
        provide(SlideScopeKey, props)
        // The slot holds exactly one slide: render it as the root, so no fragment markers are added
        return () => slots.default?.()[0]
    },
})

export const CarouselTrack = defineComponent({
    name: 'CarouselTrack',
    setup(_, { slots }) {
        const carousel = useCarousel()
        const trackRef = ref<HTMLElement | null>(null)
        let renderedCount = 0 // real slides in the last render

        // --- Tell the carousel how many slides there are ------------------------------

        const report = () => carousel.setSlideCount(renderedCount)
        onMounted(report)
        onUpdated(report)

        // --- Measure how many whole slides fit ------------------------------------------

        const measure = () => {
            const track = trackRef.value
            const slide = track?.querySelector<HTMLElement>('[data-carousel-slide]')
            if (!track || !slide) return
            // offsetWidth ignores transforms, so it is the slide's real width
            const fitCount = Math.floor((track.clientWidth + carousel.gap) / (slide.offsetWidth + carousel.gap))
            carousel.setVisibleCount(Math.max(1, fitCount))
        }

        onMounted(() => {
            watch(
                [() => carousel.gap, () => carousel.slideCount],
                (_, __, onCleanup) => {
                    const track = trackRef.value
                    if (!track) return
                    measure()
                    if (typeof ResizeObserver === 'undefined') return
                    const observer = new ResizeObserver(measure)
                    observer.observe(track)
                    const firstSlide = track.querySelector('[data-carousel-slide]')
                    if (firstSlide) observer.observe(firstSlide)
                    onCleanup(() => observer.disconnect())
                },
                { immediate: true, flush: 'post' },
            )
        })

        // --- Drag and swipe -------------------------------------------------------------

        let pointerStartX: number | null = null // null when no pointer is down
        let dragOriginX = 0                    // where the drag really began (after the 5px threshold)
        let stepPx = 1                         // slide width + gap in px, measured on pointer down
        let dragStarted = false
        let justDragged = false                // swallows the click that follows a drag
        let samples: { x: number; t: number }[] = []
        let activePointerId: number | null = null // the pointer being tracked, if any
        let removeWindowListeners: (() => void) | null = null

        // Pointer speed over the last ~100 ms, in px per ms (negative = moving left)
        const getPointerVelocity = (releaseTime: number) => {
            if (samples.length < 2) return 0
            const firstSample = samples[0]
            const lastSample = samples[samples.length - 1]

            // The pointer stopped before lifting: no flick
            if (releaseTime - lastSample.t > 50) return 0

            const elapsedMs = lastSample.t - firstSample.t
            return elapsedMs > 0 ? (lastSample.x - firstSample.x) / elapsedMs : 0
        }

        const onPointerMove = (event: PointerEvent) => {
            if (pointerStartX === null) return
            // No button held (e.g. released outside the window before capture): drop the stale press
            if (event.buttons === 0 && !dragStarted) {
                pointerStartX = null
                removeWindowListeners?.()
                return
            }

            samples.push({ x: event.clientX, t: event.timeStamp })
            while (samples.length > 2 && event.timeStamp - samples[0].t > 100) samples.shift()

            if (!dragStarted) {
                if (Math.abs(event.clientX - pointerStartX) < 5) return // so clicks still work
                dragStarted = true
                dragOriginX = event.clientX // measure from here, so the slides don't jump
                try {
                    trackRef.value?.setPointerCapture(event.pointerId) // keeps hover effects elsewhere quiet
                } catch {
                    // the pointer is no longer active: the window listeners still cover the release
                }
                carousel.startDrag()
            }

            carousel.moveDrag((event.clientX - dragOriginX) / stepPx)
        }

        const onPointerEnd = (event: PointerEvent) => {
            removeWindowListeners?.()
            if (pointerStartX === null) return
            const wasDragging = dragStarted
            pointerStartX = null
            dragStarted = false
            if (!wasDragging) return

            justDragged = true
            setTimeout(() => {
                justDragged = false
            }, 0)

            // px per ms → slides per second, with forward (dragging left) positive
            carousel.releaseDrag((-getPointerVelocity(event.timeStamp) * 1000) / stepPx)
        }

        // Move and release are heard on window, so a release anywhere (outside the carousel, over an
        // iframe, or after pointer capture is lost) still ends the drag
        const onPointerDown = (event: PointerEvent) => {
            if (event.pointerType === 'mouse' && event.button !== 0) return
            // A second finger mid-drag would reset the start point and make the slides jump.
            // The same pointer pressing again (its release was missed) starts over instead.
            if (activePointerId !== null && activePointerId !== event.pointerId) return
            const slide = trackRef.value?.querySelector<HTMLElement>('[data-carousel-slide]')
            stepPx = slide ? slide.offsetWidth + carousel.gap : 1
            pointerStartX = event.clientX
            dragOriginX = event.clientX
            samples = [{ x: event.clientX, t: event.timeStamp }]

            removeWindowListeners?.()
            const { pointerId } = event
            activePointerId = pointerId
            const move = (e: PointerEvent) => e.pointerId === pointerId && onPointerMove(e)
            const end = (e: PointerEvent) => e.pointerId === pointerId && onPointerEnd(e)
            window.addEventListener('pointermove', move)
            window.addEventListener('pointerup', end)
            window.addEventListener('pointercancel', end)
            removeWindowListeners = () => {
                window.removeEventListener('pointermove', move)
                window.removeEventListener('pointerup', end)
                window.removeEventListener('pointercancel', end)
                removeWindowListeners = null
                activePointerId = null
            }
        }

        // Unmounting mid-drag must not leave listeners on window
        onBeforeUnmount(() => removeWindowListeners?.())

        const dragListeners = {
            onPointerdown: onPointerDown,
            onDragstart: (event: DragEvent) => event.preventDefault(),
            onClickCapture: (event: MouseEvent) => {
                if (justDragged) {
                    event.preventDefault()
                    event.stopPropagation()
                }
            },
        }

        return () => {
            // --- Ring of slides ---------------------------------------------------------

            const slides = flattenVNodes(slots.default?.())
            const slideCount = slides.length
            renderedCount = slideCount
            const infinite = carousel.type === 'infinite' && slideCount > 1
            const { visibleCount } = carousel

            // Repeat the slides to fill the track plus a spare on each side. The +3 stops a wrapping
            // slide from popping in at a partly visible edge.
            const copyCount = infinite ? Math.ceil((visibleCount + 3) / slideCount) : 1
            const ring = Array.from({ length: slideCount * copyCount }, (_, ringIndex) => ({
                slide: slides[ringIndex % slideCount],
                ringIndex,
                slideIndex: ringIndex % slideCount,
                isClone: ringIndex >= slideCount,
            }))

            // Screen readers and Tab follow DOM order, not drawn order, so the visible slides must be
            // consecutive in the DOM. The DOM list starts at a "seam" that moves in blocks, so the visible
            // run never wraps past its end. A block is at least 4 (the ring has at least visibleCount + 3
            // slides), so the list is reordered only occasionally.
            const ringSize = ring.length
            const blockSize = ringSize - visibleCount + 1
            const seam = infinite ? mod(Math.floor(carousel.settledPosition / blockSize) * blockSize, ringSize) : 0
            const domOrder = [...ring.slice(seam), ...ring.slice(0, seam)]

            // overflow hidden clips off-screen slides; the grid keeps the height of the tallest slide
            return h(
                'div',
                {
                    ref: trackRef,
                    'data-dragging': carousel.dragging ? '' : undefined,
                    ...(carousel.draggable ? dragListeners : {}),
                    style: {
                        display: 'grid',
                        overflow: 'hidden',
                        touchAction: 'pan-y', // vertical page scrolling still works on touch
                    },
                },
                domOrder.map(({ slide, ringIndex, slideIndex, isClone }) =>
                    h(
                        SlideScopeProvider,
                        {
                            key: `${String(slide.key ?? slideIndex)}-${isClone ? ringIndex : 'real'}`,
                            ringIndex,
                            ringSize,
                            slideIndex,
                            slideCount,
                            isClone,
                        },
                        // Each copy needs its own vnode: one vnode can't be mounted twice
                        () => (isClone ? cloneVNode(slide) : slide),
                    ),
                ),
            )
        }
    },
})
