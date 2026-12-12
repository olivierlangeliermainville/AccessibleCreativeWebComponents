import type { StyleDef } from '../../types'
import { UnderlineSweep } from './UnderlineSweep'

export const underlineSweepStyle: StyleDef = {
    slug: 'underline-sweep',
    name: 'Underline sweep',
    kind: 'motion',
    summary: 'An underline grows under each link on hover or focus. The current page keeps a full one.',
    technique: [
        'The underline is a background image, so its width can transition with background-size.',
        'It starts at the right edge in right-to-left pages.',
        'Focus shows the same sweep as hover, plus the usual outline.',
    ],
    Demo: UnderlineSweep,
}
