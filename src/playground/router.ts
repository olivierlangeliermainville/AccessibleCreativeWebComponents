import { useSyncExternalStore } from 'react'

// A tiny path router for the playground. Real paths (/components/button/neon) rather than hash
// routes, so the hash stays free for skip links and in-page anchors.

export type Route =
    | { name: 'home' }
    | { name: 'about' }
    | { name: 'component'; slug: string }
    | { name: 'style'; slug: string; style: string }
    | { name: 'not-found' }

export function parse(pathname: string): Route {
    const parts = pathname.split('/').filter(Boolean).map(decodeURIComponent)
    if (parts.length === 0 || (parts.length === 1 && parts[0] === 'components')) return { name: 'home' }
    if (parts.length === 1 && parts[0] === 'about') return { name: 'about' }
    if (parts[0] === 'components' && parts.length === 2) return { name: 'component', slug: parts[1] }
    if (parts[0] === 'components' && parts.length === 3) return { name: 'style', slug: parts[1], style: parts[2] }
    return { name: 'not-found' }
}

export const paths = {
    home: '/',
    about: '/about',
    component: (slug: string) => `/components/${slug}`,
    style: (slug: string, style: string) => `/components/${slug}/${style}`,
}

const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
    listeners.add(listener)
    window.addEventListener('popstate', listener)
    return () => {
        listeners.delete(listener)
        window.removeEventListener('popstate', listener)
    }
}

export function navigate(to: string, { replace = false } = {}) {
    if (replace) window.history.replaceState(null, '', to)
    else window.history.pushState(null, '', to)
    listeners.forEach((listener) => listener())
}

export function usePathname() {
    return useSyncExternalStore(subscribe, () => window.location.pathname)
}

// Turns same-origin link clicks into client-side navigation. Anything the browser should handle
// itself is left alone: modified clicks, new tabs, downloads, other pages (vue.html) and links
// that only change the hash.
export function interceptLinks(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const anchor = (event.target as Element | null)?.closest?.('a[href]')
    if (!(anchor instanceof HTMLAnchorElement)) return
    if (anchor.target && anchor.target !== '_self') return
    if (anchor.hasAttribute('download') || anchor.getAttribute('aria-disabled') === 'true') return
    const url = new URL(anchor.href)
    if (url.origin !== window.location.origin || /\.\w+$/.test(url.pathname)) return
    if (url.pathname === window.location.pathname && url.hash) return
    event.preventDefault()
    if (url.pathname + url.search !== window.location.pathname + window.location.search) navigate(url.pathname + url.search)
}

// Old playground links were hash routes (#/button). Send them to their new path.
export function redirectLegacyHash() {
    const match = window.location.hash.match(/^#\/([\w-]+)$/)
    if (match && window.location.pathname === '/') navigate(paths.component(match[1]), { replace: true })
}
