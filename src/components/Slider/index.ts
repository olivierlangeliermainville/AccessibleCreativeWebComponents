import SliderRoot, { SliderLabel, SliderTrack, SliderRange, SliderThumb } from './Slider'

// Dot notation: works in client components
export const Slider = Object.assign(SliderRoot, {
    Label: SliderLabel,
    Track: SliderTrack,
    Range: SliderRange,
    Thumb: SliderThumb,
})

// Named exports: work everywhere, including server components
export { SliderLabel, SliderTrack, SliderRange, SliderThumb }
export type { SliderProps, SliderThumbProps } from './Slider'
