import type { StyleDef } from '../../types'
import { BottomSheet } from './BottomSheet'

export const bottomSheetStyle: StyleDef = {
    slug: 'bottom-sheet',
    name: 'Bottom sheet',
    kind: 'motion',
    summary: 'A sheet that slides up from the bottom of the screen, as on a phone.',
    technique: [
        'It is still a modal Dialog: focus is trapped, Escape closes it and focus goes back to the trigger.',
        'The slide is CSS only: starting:open: sets where it comes from, transition-discrete keeps it visible while it leaves.',
        'The grab handle is decoration and hidden from screen readers.',
    ],
    Demo: BottomSheet,
}
