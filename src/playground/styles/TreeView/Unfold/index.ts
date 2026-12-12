import type { StyleDef } from '../../types'
import { Unfold } from './Unfold'

export const unfoldStyle: StyleDef = {
    slug: 'unfold',
    name: 'Unfold',
    kind: 'motion',
    summary: 'Folders unroll their contents and the caret turns as they open.',
    technique: [
        'Groups use the hidden attribute, so the slide-down keyframe replays on every open.',
        'Indentation comes from --tree-level, which each item sets for you.',
        'Leaf items keep an invisible caret so every name lines up.',
    ],
    Demo: Unfold,
}
