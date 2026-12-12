import type { StyleDef } from '../../types'
import { SlideDown } from './SlideDown'

export const slideDownStyle: StyleDef = {
    slug: 'slide-down',
    name: 'Slide down',
    kind: 'motion',
    summary: 'The panel unrolls from the top while the chevron flips.',
    technique: [
        'The panel uses the hidden attribute, so a CSS keyframe runs each time it is shown.',
        'The keyframe animates clip-path and translate, which never shift the layout.',
        'motion-safe: drops the animation for people who ask for reduced motion.',
    ],
    Demo: SlideDown,
}
