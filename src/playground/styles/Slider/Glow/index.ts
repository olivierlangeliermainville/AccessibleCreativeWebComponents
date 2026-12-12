import type { StyleDef } from '../../types'
import { Glow } from './Glow'

export const glowStyle: StyleDef = {
    slug: 'glow',
    name: 'Glowing volume',
    kind: 'motion',
    summary: 'A slim glowing bar that thickens on hover, with a thumb that grows when you grab or focus it.',
    technique: [
        'The track thickens by changing its padding; the range and thumb follow with group-hover.',
        'Focus makes the thumb bigger as well as outlining it.',
        'All transitions turn off with motion-reduce.',
    ],
    Demo: Glow,
}
