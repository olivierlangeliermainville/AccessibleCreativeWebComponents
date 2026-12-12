import type { StyleDef } from '../../types'
import { DrawnTick } from './DrawnTick'

export const drawnTickStyle: StyleDef = {
    slug: 'drawn-tick',
    name: 'Drawn tick',
    kind: 'motion',
    summary: 'The box fills and the tick draws itself in one stroke.',
    technique: [
        'The tick is an SVG path with pathLength=1, so a dash of 1 hides it and an offset of 0 shows it all.',
        'It is a sibling of the real checkbox and reacts with peer-data-[state=checked].',
        'The input is the native one with appearance-none: Space, labels and forms work as usual.',
    ],
    Demo: DrawnTick,
}
