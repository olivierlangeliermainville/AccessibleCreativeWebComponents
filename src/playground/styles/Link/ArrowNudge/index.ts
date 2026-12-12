import type { StyleDef } from '../../types'
import { ArrowNudge } from './ArrowNudge'

export const arrowNudgeStyle: StyleDef = {
    slug: 'arrow-nudge',
    name: 'Arrow nudge',
    kind: 'motion',
    summary: 'Arrows that lean in the direction of travel: forward for pages here, up and out for other sites.',
    technique: [
        'external sets data-external, so the ↗ is drawn with a pseudo-element only on links that leave the site.',
        'newTab tells screen reader users the link opens a new tab.',
        'The → flips in right-to-left pages.',
    ],
    Demo: ArrowNudge,
}
