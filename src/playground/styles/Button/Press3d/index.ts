import type { StyleDef } from '../../types'
import { Press3d } from './Press3d'

export const press3dStyle: StyleDef = {
    slug: 'press-3d',
    name: 'Pressable 3D',
    kind: 'motion',
    summary: 'A chunky button with a solid edge that sinks when you press it. The toggle stays half pressed while on.',
    technique: [
        'The edge is a hard box-shadow; active: moves the button down by the same height and removes it.',
        'ToggleButton exposes aria-pressed, so the on state is styled from it.',
        'The movement is 100 ms and turns off with motion-reduce.',
    ],
    Demo: Press3d,
}
