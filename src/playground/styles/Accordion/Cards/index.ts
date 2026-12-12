import type { StyleDef } from '../../types'
import { Cards } from './Cards'

export const cardsStyle: StyleDef = {
    slug: 'cards',
    name: 'Cards',
    kind: 'look',
    summary: 'Each item is its own card. The open card lights up and its plus turns into a cross.',
    technique: [
        'The item reads the trigger state with has-[[aria-expanded=true]], so no extra state is needed.',
        'The icon rotates with group-aria-expanded:rotate-45 on the trigger.',
        'type="multiple" lets several cards stay open.',
    ],
    Demo: Cards,
}
