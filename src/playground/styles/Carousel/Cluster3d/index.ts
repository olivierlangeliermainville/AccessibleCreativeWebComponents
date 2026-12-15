import type { StyleDef } from '../../types'
import { Cluster3d } from './Cluster3d'

export const cluster3dStyle: StyleDef = {
    slug: '3d-cluster',
    name: '3d Cluster',
    kind: 'motion',
    summary: 'Fruit floats in a cluster; the carousel picks the current slide’s fruit out of it and holds it up to the camera.',
    technique: [
        'The carousel holds all the content as text; the 3D canvas is decorative and hidden from screen readers.',
        'onSlideChange tells the scene which fruit to show, so Prev, Next, the dots, swiping and the keyboard all drive it.',
        'Each fruit type is drawn with instancing, collides through a simplified mesh, and floats on Rapier physics pulled to the centre.',
        'The picked fruit leaves the physics (kinematic body), flies to the camera on a spring ease and spins; the next slide hands it back.',
    ],
    Demo: Cluster3d,
}
