import type { StyleDef } from '../../types'
import { DayNight } from './DayNight'

export const dayNightStyle: StyleDef = {
    slug: 'day-night',
    name: 'Day and night',
    kind: 'motion',
    summary: 'The sky darkens, stars come out and the sun bounces across and turns into a moon.',
    technique: [
        'Everything reacts to data-checked on the switch and its thumb, so there is no state to manage.',
        'The moon is the same circle as the sun with an inset shadow.',
        'The label is a real <label for>, so clicking “Dark theme” toggles it too.',
    ],
    Demo: DayNight,
}
