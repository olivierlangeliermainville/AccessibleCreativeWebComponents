import type { StyleDef } from '../../types'
import { ZoomBlur } from './ZoomBlur'

export const zoomBlurStyle: StyleDef = {
    slug: 'zoom-blur',
    name: 'Zoom and blur',
    kind: 'motion',
    summary: 'The dialog zooms in with a slight overshoot while the page behind it blurs.',
    technique: [
        'The blur is backdrop:backdrop-blur-md on the native ::backdrop.',
        'The overshoot is a cubic-bezier with a value above 1, not a JavaScript spring.',
        'motion-reduce turns both transitions off; the dialog then simply appears.',
    ],
    Demo: ZoomBlur,
}
