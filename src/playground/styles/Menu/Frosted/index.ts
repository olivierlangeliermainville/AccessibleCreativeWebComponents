import type { StyleDef } from '../../types'
import { Frosted } from './Frosted'

export const frostedStyle: StyleDef = {
    slug: 'frosted',
    name: 'Frosted glass',
    kind: 'look',
    summary: 'A translucent menu that blurs what is behind it and pops open from its corner.',
    technique: [
        'backdrop-blur-xl on a half-transparent background gives the frosted look; the text stays readable because the blur is strong.',
        'The pop-in starts from the corner nearest the button, and flips in right-to-left pages.',
        'Focus follows the pointer in a Menu, so focus: styles cover hover and keyboard at once.',
    ],
    Demo: Frosted,
}
