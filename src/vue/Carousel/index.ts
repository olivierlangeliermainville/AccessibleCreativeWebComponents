import { Carousel as CarouselRoot } from './Carousel'
import { CarouselTrack } from './CarouselTrack'
import { CarouselSlide } from './CarouselSlide'
import { CarouselPrev, CarouselNext, CarouselPlayPause } from './CarouselControls'
import { CarouselDots } from './CarouselDots'

// Dot syntax in templates: <Carousel.Track>, <Carousel.Slide>, ...
export const Carousel = Object.assign(CarouselRoot, {
    Track: CarouselTrack,
    Slide: CarouselSlide,
    Prev: CarouselPrev,
    Next: CarouselNext,
    PlayPause: CarouselPlayPause,
    Dots: CarouselDots,
})

export { CarouselTrack, CarouselSlide, CarouselPrev, CarouselNext, CarouselPlayPause, CarouselDots }

// Composables for building your own controls and effects
export { useCarouselState, useCarouselFrame } from './public'

export type { CarouselProps } from './Carousel'
export type { DotSlotProps } from './CarouselDots'

// The option types are the same as React's: they don't depend on the framework
export type {
    CarouselLabels,
    CarouselType,
    Direction,
    Easing,
    Ease,
    DragOptions,
    MomentumOptions,
    AutoPlayOptions,
    StepAutoPlay,
    GlideAutoPlay,
    GlideEase,
    SteerOptions,
    PauseOptions,
    MotionFrame,
} from '../../components/Carousel/types'
