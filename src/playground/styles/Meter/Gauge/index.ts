import type { StyleDef } from '../../types'
import { Gauge } from './Gauge'

export const gaugeStyle: StyleDef = {
    slug: 'gauge',
    name: 'Ring gauge',
    kind: 'motion',
    summary: 'A circular gauge that sweeps to its new value and changes colour as it gets busy.',
    technique: [
        'Meter sets --meter-percent; a conic-gradient draws the ring from it.',
        'The variable is registered with @property in CSS, which is what lets it transition.',
        'data-level (optimum, suboptimum, poor) picks the colour, from low, high and optimum.',
    ],
    Demo: Gauge,
}
