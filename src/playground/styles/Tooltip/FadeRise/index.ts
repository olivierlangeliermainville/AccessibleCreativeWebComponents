import type { StyleDef } from '../../types'
import { FadeRise } from './FadeRise'

export const fadeRiseStyle: StyleDef = {
    slug: 'fade-rise',
    name: 'Fade and rise',
    kind: 'motion',
    summary: 'Small labels for icon buttons that float up as they appear.',
    technique: [
        'kind="label" makes the tooltip the button’s name, so the icons need no aria-label.',
        'The content uses the hidden attribute, so the keyframe replays each time it shows.',
        'Escape hides it without moving focus, as WCAG 1.4.13 asks.',
    ],
    Demo: FadeRise,
}
