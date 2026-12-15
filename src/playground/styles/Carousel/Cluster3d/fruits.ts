// The fruit: how each one is set up in 3D, and what its slide says. One list, so the scene's
// fruit and the carousel's slides are always in the same order.

import bananaUrl from '../../../../assets/3d/glb/banana.glb?url'
import lemonUrl from '../../../../assets/3d/glb/lemon.glb?url'
import mangoUrl from '../../../../assets/3d/glb/mango.glb?url'
import peachUrl from '../../../../assets/3d/glb/peach.glb?url'
import redAppleUrl from '../../../../assets/3d/glb/red_apple.glb?url'

// How a fruit collides. 'hull' wraps it in one convex shape: cheapest, fine for round fruit.
// 'decomposition' splits it into several convex parts, for bent shapes like the banana.
export type ColliderShape = 'hull' | 'decomposition'

export type Fruit = {
    name: string
    url: string
    size: number // largest side, in scene units
    collider: ColliderShape
    detail: number // multiplies settings.colliderTriangles: bent shapes need more
    // The slide
    description: string
    facts: { label: string; value: string }[]
}

export const fruits: Fruit[] = [
    {
        name: 'Banana',
        url: bananaUrl,
        size: 1.4,
        collider: 'decomposition',
        detail: 1,
        description: 'Botanically a berry, and it grows on the largest plant without a woody stem: the banana “tree” is a giant herb.',
        facts: [
            { label: 'First grown', value: 'Southeast Asia and New Guinea' },
            { label: 'Energy', value: '89 kcal per 100 g' },
            { label: 'Season', value: 'All year' },
        ],
    },
    {
        name: 'Lemon',
        url: lemonUrl,
        size: 0.8,
        collider: 'hull',
        detail: 1,
        description: 'A hybrid of bitter orange and citron. Its sourness comes from citric acid, about 5% of the juice.',
        facts: [
            { label: 'First grown', value: 'Northeast India and Myanmar' },
            { label: 'Energy', value: '29 kcal per 100 g' },
            { label: 'Season', value: 'Winter, in most of the north' },
        ],
    },
    {
        name: 'Mango',
        url: mangoUrl,
        size: 1,
        collider: 'hull',
        detail: 1,
        description: 'The national fruit of India, and a cousin of cashews and pistachios: they all belong to the same family.',
        facts: [
            { label: 'First grown', value: 'South Asia' },
            { label: 'Energy', value: '60 kcal per 100 g' },
            { label: 'Season', value: 'Spring to summer' },
        ],
    },
    {
        name: 'Peach',
        url: peachUrl,
        size: 0.9,
        collider: 'hull',
        detail: 1,
        description: 'Named Prunus persica after Persia, where Europe first met it, though it comes from China. Almonds are a close relative.',
        facts: [
            { label: 'First grown', value: 'China' },
            { label: 'Energy', value: '39 kcal per 100 g' },
            { label: 'Season', value: 'Summer' },
        ],
    },
    {
        name: 'Red apple',
        url: redAppleUrl,
        size: 0.9,
        collider: 'hull',
        detail: 1,
        description: 'About a quarter of an apple is air, which is why apples float. Their wild ancestor still grows in Kazakhstan.',
        facts: [
            { label: 'First grown', value: 'Central Asia' },
            { label: 'Energy', value: '52 kcal per 100 g' },
            { label: 'Season', value: 'Late summer to autumn' },
        ],
    },
]
