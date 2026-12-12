import type { StyleDef } from '../../types'
import { UtilityBar } from './UtilityBar'

export const utilityBarStyle: StyleDef = {
    slug: 'utility-bar',
    name: 'Utility bar',
    kind: 'look',
    summary: 'A skip link that is always visible, in a thin bar above the header. Helpful to people who use a keyboard but no screen reader.',
    technique: [
        'hideUntilFocused={false} turns off the hiding entirely.',
        'Sighted keyboard users see it before they start tabbing, so they know it is there.',
    ],
    Demo: UtilityBar,
}
