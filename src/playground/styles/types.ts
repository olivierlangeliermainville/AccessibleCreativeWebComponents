import type { ComponentType } from 'react'

// One way to style or animate a component. Each gets its own page at /components/<slug>/<style>.
export type StyleDef = {
    slug: string
    name: string
    // 'look' changes how it appears; 'motion' is mostly about how it moves
    kind: 'look' | 'motion'
    summary: string
    // The few things that make it work, in plain words
    technique: string[]
    Demo: ComponentType
}

export const ring = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
