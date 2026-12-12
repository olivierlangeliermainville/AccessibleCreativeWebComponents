import { Slider as SliderRoot, SliderLabel, SliderTrack, SliderRange, SliderThumb } from './Slider'

// Dot syntax in templates: <Slider.Thumb>
export const Slider = Object.assign(SliderRoot, {
    Label: SliderLabel,
    Track: SliderTrack,
    Range: SliderRange,
    Thumb: SliderThumb,
})

export { SliderLabel, SliderTrack, SliderRange, SliderThumb }
