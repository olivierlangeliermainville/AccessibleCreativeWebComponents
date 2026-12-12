import type { StyleDef } from '../../types'
import { Reactions } from './Reactions'

export const reactionsStyle: StyleDef = {
    slug: 'reactions',
    name: 'Reactions',
    kind: 'motion',
    summary: 'Emoji reactions that tint and bounce when you add yours. Pick as many as you like.',
    technique: [
        'type="multiple" lets several be pressed at once; data-pressed styles each one.',
        'The bounce is a keyframe that only applies while pressed, so it plays once each time you press.',
        'Each button’s label includes its count, and the emoji is hidden from screen readers.',
    ],
    Demo: Reactions,
}
