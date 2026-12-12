import type { StyleDef } from '../../types'
import { SignalBars } from './SignalBars'

export const signalBarsStyle: StyleDef = {
    slug: 'signal-bars',
    name: 'Signal bars',
    kind: 'look',
    summary: 'Five bars, as on a phone. The number of lit bars is the value.',
    technique: [
        'The bars are hidden from screen readers; the meter itself says “3 of 5 bars” through valueText.',
        'Colour follows data-level, and the bar count and text carry the meaning without it.',
    ],
    Demo: SignalBars,
}
