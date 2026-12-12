import type { StyleDef } from '../../types'
import { Segmented } from './Segmented'

export const segmentedStyle: StyleDef = {
    slug: 'segmented',
    name: 'Segmented control',
    kind: 'motion',
    summary: 'Three options in a pill, with a white highlight that slides to the one you pick.',
    technique: [
        'The radios are real but visually hidden; each label shows its state with has-[:checked].',
        'Focus is drawn on the label with has-[:focus-visible], since the radio itself is hidden.',
        'Arrow keys move and select, as in any radio group.',
    ],
    Demo: Segmented,
}
