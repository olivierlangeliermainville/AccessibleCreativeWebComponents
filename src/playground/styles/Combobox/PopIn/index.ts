import type { StyleDef } from '../../types'
import { PopIn } from './PopIn'

export const popInStyle: StyleDef = {
    slug: 'pop-in',
    name: 'Pop-in list',
    kind: 'motion',
    summary: 'The list springs open from the field, and the highlighted option slides in a little.',
    technique: [
        'The listbox is hidden with the hidden attribute when closed, so a keyframe replays each time it opens.',
        'The highlight follows data-highlighted, which tracks both the keyboard and the pointer.',
        'The chosen option is styled from aria-selected.',
    ],
    Demo: PopIn,
}
