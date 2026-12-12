import type { StyleDef } from '../../types'
import { Toasts } from './Toasts'

export const toastsStyle: StyleDef = {
    slug: 'toasts',
    name: 'Toasts',
    kind: 'motion',
    summary: 'Polite status toasts that spring up from the bottom and leave on their own. Each can also be dismissed.',
    technique: [
        'Each toast is mounted with its message as a polite Alert, so screen readers read it once without interrupting.',
        'The dismiss button sits beside the Alert, not inside it, so it is not read as part of the message.',
        'No more than three at a time, and none disappears before five seconds.',
    ],
    Demo: Toasts,
}
