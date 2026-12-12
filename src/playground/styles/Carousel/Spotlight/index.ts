import type { StyleDef } from '../../types'
import { Spotlight } from './Spotlight'

export const spotlightStyle: StyleDef = {
    slug: 'spotlight',
    name: 'Spotlight',
    kind: 'motion',
    summary: 'Slides in view are full size; the ones peeking in from the edges shrink and fade back.',
    technique: [
        'Carousel.Slide sets data-active on the slides in view, so group-data-[active] does the rest.',
        'The effect is on a child of the slide: the slide’s own transform is used for its position.',
        'Slides out of view are also hidden from screen readers and from Tab by the carousel.',
    ],
    Demo: Spotlight,
}
