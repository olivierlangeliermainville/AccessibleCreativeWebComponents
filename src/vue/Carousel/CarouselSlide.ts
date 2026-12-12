import { defineComponent, h, inject, onBeforeUnmount, onMounted, onUpdated, ref } from 'vue'
import type { DrawSlide } from '../../components/Carousel/internal'
import { mod } from '../shared'
import { noSlideScope, SlideScopeKey, useCarousel } from './context'

export const CarouselSlide = defineComponent({
    name: 'CarouselSlide',
    setup(_, { slots }) {
        const carousel = useCarousel()
        const scope = inject(SlideScopeKey, noSlideScope)
        const slideRef = ref<HTMLElement | null>(null)
        let wasNear = true // was it near the screen when it was last drawn?

        // Offsets run over [-1, ringSize - 2]: one slide waits on the left, the rest line up on the right.
        // A slide leaving that window reappears at the other end, off-screen, so the wrap is invisible.
        const wrapOffset = (offset: number) => {
            const isLooping = carousel.type === 'infinite' && scope.slideCount > 1 && scope.ringSize > 0
            return isLooping ? mod(offset + 1, scope.ringSize) - 1 : offset
        }

        // 100% is the slide's own width, so one step = width + gap. This stays exact for fractional
        // widths, where pixel steps from offsetWidth (which rounds) would drift along a long ring.
        const toTransform = (offset: number) => `translateX(calc(${offset} * (100% + ${carousel.gap}px)))`

        // Called by the carousel on every frame. It reads the latest values each time.
        const draw: DrawSlide = (drawnPosition, force) => {
            const element = slideRef.value
            if (!element) return
            const offset = wrapOffset(scope.ringIndex - drawnPosition)

            // "Near" is the screen plus a slide or two on each side. A slide that is far now and was
            // far when last drawn can't be seen at either spot, so skip it. It is drawn once on the
            // way out and again as soon as it comes back near.
            const near = offset > -2 && offset < carousel.visibleCount + 1
            if (!near && !wasNear && !force) return
            wasNear = near

            element.style.transform = toTransform(offset)
            // Only near slides get a compositor layer, promoted just before they scroll in
            element.style.willChange = near ? 'transform' : 'auto'
        }

        let unregister: (() => void) | undefined
        onMounted(() => {
            unregister = carousel.registerSlide(draw)
            draw(carousel.currentPosition(), true)
        })
        // A re-render writes the resting transform back, so put the slide where the motion has it
        onUpdated(() => draw(carousel.currentPosition(), true))
        onBeforeUnmount(() => unregister?.())

        return () => {
            const restOffset = wrapOffset(scope.ringIndex - carousel.settledPosition)

            // Only on-screen slides are exposed to screen readers and the keyboard. This uses the settled
            // position so nothing flickers mid-animation. A copy is exposed only when the visible window
            // lands on it, so each real slide is exposed at most once.
            const isVisible =
                restOffset >= 0 &&
                restOffset < carousel.visibleCount &&
                (!scope.isClone || scope.slideCount >= carousel.visibleCount)

            return h(
                'div',
                {
                    ref: slideRef,
                    role: 'group',
                    'aria-roledescription': 'slide',
                    'aria-label':
                        scope.slideCount > 0 ? carousel.labels.slide(scope.slideIndex + 1, scope.slideCount) : undefined,
                    'aria-hidden': isVisible ? undefined : 'true',
                    inert: isVisible ? undefined : '',
                    'data-active': isVisible ? '' : undefined,
                    'data-carousel-clone': scope.isClone ? '' : undefined,
                    'data-carousel-slide': '',
                    style: {
                        gridArea: '1 / 1',
                        justifySelf: 'start', // keep the slide's own width instead of stretching
                        // Resting position, which is what the server renders. While moving, draw()
                        // overwrites it before the browser paints.
                        transform: toTransform(restOffset),
                    },
                },
                slots.default?.(),
            )
        }
    },
})
