import type { StyleDef } from '../../types'
import { Neon } from './Neon'

export const neonStyle: StyleDef = {
    slug: 'neon',
    name: 'Neon glow',
    kind: 'look',
    summary: 'An outlined button that glows on hover and focus, and pulses while it is loading.',
    technique: [
        'The glow is a box-shadow that transitions from zero spread, so it adds no layout shift.',
        'data-loading and aria-disabled come from Button: style the states without tracking them yourself.',
        'Focus gets the same glow as hover plus an offset outline, so keyboard users see it.',
    ],
    Demo: Neon,
}
