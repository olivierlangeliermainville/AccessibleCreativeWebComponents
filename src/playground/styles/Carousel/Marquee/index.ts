import type { StyleDef } from '../../types'
import { Marquee } from './Marquee'

export const marqueeStyle: StyleDef = {
    slug: 'marquee',
    name: 'Logo marquee',
    kind: 'motion',
    summary: 'A row of names that glides forever, fades out at both edges and eases to a stop on hover.',
    technique: [
        'type="infinite" with autoPlay speed gives a constant glide instead of steps.',
        'Carousel.PlayPause comes first so keyboard users can stop it before anything else.',
        'The fade at the edges is a mask-image, so it works on any background.',
        'With reduced motion, the carousel does not glide.',
    ],
    Demo: Marquee,
}
