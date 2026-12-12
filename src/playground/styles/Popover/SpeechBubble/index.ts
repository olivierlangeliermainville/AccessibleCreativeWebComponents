import type { StyleDef } from '../../types'
import { SpeechBubble } from './SpeechBubble'

export const speechBubbleStyle: StyleDef = {
    slug: 'speech-bubble',
    name: 'Speech bubble',
    kind: 'look',
    summary: 'A light bubble with a tail that pops out of a help button.',
    technique: [
        'The tail is a ::before square, rotated 45° and tucked behind the top edge.',
        'The icon-only trigger has an aria-label; Popover.Title names the popover itself.',
        'It pops in from the top, where the tail points.',
    ],
    Demo: SpeechBubble,
}
