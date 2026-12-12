import { computed, onBeforeUnmount, onMounted } from 'vue'
import type { MotionFrame } from '../../components/Carousel/types'
import { useCarousel } from './context'

// For building your own controls inside <Carousel>: dots, a counter, a custom play button.
// Only values that change once per slide or per interaction. Each one is a read-only ref, so
// destructure freely: `const { activeIndex, slideCount } = useCarouselState()`.
export function useCarouselState() {
    const carousel = useCarousel()
    return {
        activeIndex: computed(() => carousel.activeIndex), // the first visible slide, 0-based
        slideCount: computed(() => carousel.slideCount),
        playing: computed(() => carousel.playing),         // false once the user has paused autoplay
        dragging: computed(() => carousel.dragging),
        direction: computed(() => carousel.direction),     // 'forward' | 'backward': where autoplay is heading
        canPrev: computed(() => carousel.canPrev),
        canNext: computed(() => carousel.canNext),
        goTo: (index: number) => carousel.goTo(index),
        next: () => carousel.step(1), // like the Next button: moves one slide, and steers if `steer.buttons` is on
        prev: () => carousel.step(-1),
        play: () => carousel.setPlaying(true),
        pause: () => carousel.setPlaying(false),
    }
}

// Runs `callback` on every frame while the carousel moves, without re-rendering your component.
// For things that follow the motion: parallax, a 3D scene, a canvas.
export function useCarouselFrame(callback: (frame: MotionFrame) => void) {
    const { subscribeFrame } = useCarousel()
    let unsubscribe: (() => void) | undefined
    onMounted(() => {
        unsubscribe = subscribeFrame(callback)
    })
    onBeforeUnmount(() => unsubscribe?.())
}
