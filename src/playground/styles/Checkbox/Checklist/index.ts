import type { StyleDef } from '../../types'
import { Checklist } from './Checklist'

export const checklistStyle: StyleDef = {
    slug: 'checklist',
    name: 'Checklist',
    kind: 'look',
    summary: 'Round checkboxes in a task list. Done tasks fade and get struck through, and a bar tracks progress.',
    technique: [
        'The row reacts to its own checkbox with has-[:checked], so it needs no extra state.',
        'The strike is a line that scales across the text, so it can animate.',
        'The progress bar is decoration; the “2 of 4 done” text carries the same information.',
    ],
    Demo: Checklist,
}
