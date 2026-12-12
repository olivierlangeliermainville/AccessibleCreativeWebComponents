import type { StyleDef } from '../../types'
import { Squish } from './Squish'

export const squishStyle: StyleDef = {
    slug: 'squish',
    name: 'Squish',
    kind: 'motion',
    summary: 'The thumb stretches while you hold it down, like a drop of water about to move.',
    technique: [
        'group-active: widens the thumb while the pointer or Space is held.',
        'When checked, the stretched thumb moves back a little so it stays inside the track.',
    ],
    Demo: Squish,
}
