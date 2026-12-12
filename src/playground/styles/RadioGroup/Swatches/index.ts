import type { StyleDef } from '../../types'
import { Swatches } from './Swatches'

export const swatchesStyle: StyleDef = {
    slug: 'swatches',
    name: 'Colour swatches',
    kind: 'look',
    summary: 'Round colour swatches, with a ring around the chosen one and its name in the label.',
    technique: [
        'Each radio is the swatch: appearance-none, a background colour and an aria-label with the colour’s name.',
        'The chosen ring is a double box-shadow, so it shows on light and dark colours alike.',
        'The name next to the label repeats the choice in words.',
    ],
    Demo: Swatches,
}
