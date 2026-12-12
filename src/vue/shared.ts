import { Comment, Fragment, Text, type VNode, type VNodeArrayChildren } from 'vue'

// Small things every Vue component in this package uses.

type Handler = (event: Event) => void

/**
 * Calls a listener that came in through attrs. Vue gives either one function or an array of them
 * (when a listener was merged), so both are handled.
 */
export function callHandler(handler: unknown, event: Event) {
    if (typeof handler === 'function') (handler as Handler)(event)
    else if (Array.isArray(handler)) handler.forEach((h) => callHandler(h, event))
}

/**
 * The real elements and components in a slot. `v-for` gives Fragments and `v-if` leaves
 * comments, so Fragments are opened and comments and whitespace are dropped.
 */
export function flattenVNodes(children: VNodeArrayChildren | undefined): VNode[] {
    const result: VNode[] = []
    for (const child of children ?? []) {
        if (Array.isArray(child)) result.push(...flattenVNodes(child))
        else if (child && typeof child === 'object') {
            if (child.type === Fragment) result.push(...flattenVNodes(child.children as VNodeArrayChildren))
            else if (child.type !== Comment && child.type !== Text) result.push(child)
        }
    }
    return result
}

// Hidden visually, still read by screen readers
export const visuallyHidden = {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: '0',
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    border: '0',
} as const

// Bundlers (Vite, webpack, Nuxt) replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

export function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}

export const mod = (n: number, m: number) => ((n % m) + m) % m
export const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)
