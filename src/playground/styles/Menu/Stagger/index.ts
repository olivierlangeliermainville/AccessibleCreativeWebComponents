import type { StyleDef } from '../../types'
import { Stagger } from './Stagger'

export const staggerStyle: StyleDef = {
    slug: 'stagger',
    name: 'Staggered items',
    kind: 'motion',
    summary: 'Items fade up one after another when the menu opens.',
    technique: [
        'Every item has the same keyframe and a growing animation-delay.',
        'The whole cascade lasts under 200 ms, so it never slows down someone who types ahead.',
        'Icons are hidden from screen readers; textValue keeps type-to-jump working on the words.',
    ],
    Demo: Stagger,
}
