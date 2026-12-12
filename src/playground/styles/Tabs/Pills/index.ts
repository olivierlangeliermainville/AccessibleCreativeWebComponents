import type { StyleDef } from '../../types'
import { Pills } from './Pills'

export const pillsStyle: StyleDef = {
    slug: 'pills',
    name: 'Pills',
    kind: 'look',
    summary: 'Rounded tabs in a track, with the chosen one filled. A common look for dashboards.',
    technique: [
        'Only aria-selected decides the filled look, so it always matches what screen readers hear.',
        'Panels can take focus (Tab from the list goes into the panel), so they get a focus outline too.',
    ],
    Demo: Pills,
}
