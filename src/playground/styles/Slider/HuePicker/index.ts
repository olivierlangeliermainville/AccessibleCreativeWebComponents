import type { StyleDef } from '../../types'
import { HuePicker } from './HuePicker'

export const huePickerStyle: StyleDef = {
    slug: 'hue-picker',
    name: 'Hue picker',
    kind: 'look',
    summary: 'A rainbow track whose thumb takes on the colour it points at.',
    technique: [
        'getValueText says “210 degrees, blue”, so screen readers hear a colour, not only a number.',
        'The swatch beside it is decoration; the value text carries the same information.',
        'The gradient reverses in right-to-left pages, to match the slider’s direction.',
    ],
    Demo: HuePicker,
}
