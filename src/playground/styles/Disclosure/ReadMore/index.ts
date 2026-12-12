import type { StyleDef } from '../../types'
import { ReadMore } from './ReadMore'

export const readMoreStyle: StyleDef = {
    slug: 'read-more',
    name: 'Read more',
    kind: 'look',
    summary: 'The start of an article is always visible; the rest fades in below it. The button comes after the hidden text.',
    technique: [
        'Disclosure parts can go in any order, so the panel sits above its button.',
        'The button text stays “Read more”: aria-expanded already tells screen readers whether it is open.',
        'The arrow flips with group-data-[open], set on the root.',
    ],
    Demo: ReadMore,
}
