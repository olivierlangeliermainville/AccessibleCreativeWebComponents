import type { StyleDef } from '../../types'
import { Pills } from './Pills'

export const pillsStyle: StyleDef = {
    slug: 'pills',
    name: 'Pills',
    kind: 'look',
    summary: 'Each step is a chip, and the current page is tinted. These are the real links to this page.',
    technique: [
        'The current page is styled from aria-current=page, which Breadcrumb sets for you.',
        'The › separator is decoration: Breadcrumb hides it from screen readers.',
    ],
    Demo: Pills,
}
