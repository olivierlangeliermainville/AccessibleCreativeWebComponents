import type { StyleDef } from '../../types'
import { Underline } from './Underline'

export const underlineStyle: StyleDef = {
    slug: 'underline',
    name: 'Growing underline',
    kind: 'motion',
    summary: 'The chosen tab gets an underline that grows from its centre; the panel fades up.',
    technique: [
        'The underline is an ::after scaled from 0 to 1 with aria-selected:after:scale-x-100.',
        'Panels use the hidden attribute, so the fade replays every time one is shown.',
    ],
    Demo: Underline,
}
