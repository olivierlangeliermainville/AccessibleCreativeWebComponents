import { Children, isValidElement, useEffect, useLayoutEffect, useSyncExternalStore } from 'react'

// useLayoutEffect in the browser, useEffect on the server. Layout effects never run on the server
// and React 18 warns about them there. The choice is fixed per environment, so the hook order
// never changes between renders.
export const useIsomorphicLayoutEffect = typeof document !== 'undefined' ? useLayoutEffect : useEffect

// The slides inside a Track: its element children (text, null and false are skipped)
export const toSlideElements = (children: React.ReactNode) => Children.toArray(children).filter(isValidElement)

// Hidden visually, still read by screen readers
export const visuallyHidden: React.CSSProperties = {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
}

// Reads the system "reduce motion" setting. Assumes "no preference" on the server.
export function useSystemReducedMotion() {
    return useSyncExternalStore(
        (callback) => {
            const query = window.matchMedia('(prefers-reduced-motion: reduce)')
            query.addEventListener('change', callback)
            return () => query.removeEventListener('change', callback)
        },
        () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        () => false
    )
}

export const mod = (n: number, m: number) => ((n % m) + m) % m
export const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)