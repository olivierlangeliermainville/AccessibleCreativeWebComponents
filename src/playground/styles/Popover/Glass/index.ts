import type { StyleDef } from '../../types'
import { Glass } from './Glass'

export const glassStyle: StyleDef = {
    slug: 'glass',
    name: 'Glass card',
    kind: 'look',
    summary: 'A frosted card over a colourful background, for profile and account menus.',
    technique: [
        'backdrop-blur-2xl on a white/15 background; the border is a brighter white so the edge stays visible.',
        'Text is white on a dark, blurred backdrop, which keeps the contrast up.',
    ],
    Demo: Glass,
}
