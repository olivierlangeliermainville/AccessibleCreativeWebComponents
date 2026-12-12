import type { StyleDef } from '../../types'
import { Arrow } from './Arrow'

export const arrowStyle: StyleDef = {
    slug: 'arrow',
    name: 'Coloured with arrow',
    kind: 'look',
    summary: 'A tinted tooltip with a pointer, for a longer description.',
    technique: [
        'The arrow is an ::after made of borders, coloured on one side only.',
        'The gap between button and tip is padding, not margin, so moving onto the tip does not close it.',
        'closeDelay gives the pointer a moment to get there.',
    ],
    Demo: Arrow,
}
