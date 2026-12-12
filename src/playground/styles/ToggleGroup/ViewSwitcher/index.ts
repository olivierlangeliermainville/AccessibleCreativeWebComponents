import type { StyleDef } from '../../types'
import { ViewSwitcher } from './ViewSwitcher'

export const viewSwitcherStyle: StyleDef = {
    slug: 'view-switcher',
    name: 'View switcher',
    kind: 'look',
    summary: 'Icon-only buttons for switching list, grid and board views.',
    technique: [
        'Icon buttons need a name: aria-label on each, plus a title for a hint on hover.',
        'allowEmpty={false} keeps one view chosen, like a radio group.',
        'Tab reaches the group once; arrow keys move between views.',
    ],
    Demo: ViewSwitcher,
}
