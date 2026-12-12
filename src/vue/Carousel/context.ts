import { inject, type InjectionKey } from 'vue'
import type { CarouselContextValue } from '../../components/Carousel/internal'

// Everything the parts (Track, Slide, Prev, Next, PlayPause, Dots) and the public composables can
// use. It is the React context's shape, plus one thing Vue needs: slides redraw themselves after
// they re-render, so they ask where the carousel is drawn right now.
export type CarouselContext = CarouselContextValue & {
    currentPosition: () => number
}

export const CarouselKey: InjectionKey<CarouselContext> = Symbol('Carousel')

export function useCarousel() {
    const context = inject(CarouselKey, null)
    if (!context) throw new Error('Carousel parts must be used inside <Carousel>')
    return context
}

// Given to each slide by the Track: where it sits in the ring of real slides and copies
export type SlideScope = {
    ringIndex: number   // position in the ring (real slides + copies)
    ringSize: number    // number of slides in the ring
    slideIndex: number  // index among your real slides
    slideCount: number  // number of real slides
    isClone: boolean
}

export const SlideScopeKey: InjectionKey<SlideScope> = Symbol('CarouselSlideScope')

export const noSlideScope: SlideScope = { ringIndex: 0, ringSize: 0, slideIndex: 0, slideCount: 0, isClone: false }
