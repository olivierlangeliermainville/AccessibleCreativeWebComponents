import type { StyleDef } from '../../types'
import { ErrorBanner } from './ErrorBanner'

export const errorBannerStyle: StyleDef = {
    slug: 'error-banner',
    name: 'Error banner',
    kind: 'look',
    summary: 'A form error with a coloured edge that shakes a little on each failed try. Try submitting an empty field.',
    technique: [
        'A key that changes on each submit remounts the Alert, so the message is announced again and the shake replays.',
        'The field points at the message with aria-describedby and is marked aria-invalid.',
        'The colour is backed by an icon and text, never colour alone.',
    ],
    Demo: ErrorBanner,
}
