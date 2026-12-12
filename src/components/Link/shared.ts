// Framework-neutral Link code, shared by the React and Vue builds

// Hidden visually, still read by screen readers. camelCase keys work as a React style and a Vue style
export const visuallyHiddenStyle = {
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

// Bundlers (Vite, webpack, Next, Nuxt) replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}

// Icon-only links ("→", an SVG) need a name. Warns in development when there is none
export function warnIfUnnamed(link: HTMLAnchorElement) {
    if (!isDev()) return
    const named =
        link.textContent?.trim() ||
        link.getAttribute('aria-label') ||
        link.getAttribute('aria-labelledby') ||
        link.querySelector('img[alt]:not([alt=""])')
    if (!named) {
        console.warn('Link has no accessible name. Add visible text, aria-label, or alt text on its image.')
    }
}
