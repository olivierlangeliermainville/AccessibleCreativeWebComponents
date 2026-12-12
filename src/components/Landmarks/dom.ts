// Framework-neutral landmark code, shared by the React and Vue builds

// Hidden visually, still in the tab order and read by screen readers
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

/**
 * Where a skip link leads: the element with the href's id, else the page's <main>. Focus is moved
 * there as well as scrolled to, because following a #hash doesn't move focus in every browser,
 * and then the next Tab would start from the top again.
 */
export function skipTo(href: string | undefined) {
    const id = href?.startsWith('#') ? decodeURIComponent(href.slice(1)) : ''
    const target = (id && document.getElementById(id)) || document.querySelector<HTMLElement>('main, [role="main"]')
    if (!target) return false
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus()
    return true
}

type Landmark = { el: Element; role: string }

// Landmarks a header or footer stops being when inside one of these (then it's just a group)
const SECTIONING = 'article, aside, main, nav, section, [role="article"], [role="complementary"], [role="main"], [role="navigation"], [role="region"]'

function roleOf(el: Element): string | null {
    const explicit = el.getAttribute('role')
    if (explicit) return explicit
    switch (el.tagName) {
        case 'MAIN':
            return 'main'
        case 'NAV':
            return 'navigation'
        case 'ASIDE':
            return 'complementary'
        case 'HEADER':
            return el.parentElement?.closest(SECTIONING) ? null : 'banner'
        case 'FOOTER':
            return el.parentElement?.closest(SECTIONING) ? null : 'contentinfo'
        case 'FORM':
            return nameOf(el) ? 'form' : null
        case 'SECTION':
            return nameOf(el) ? 'region' : null
        case 'SEARCH':
            return 'search'
        default:
            return null
    }
}

function nameOf(el: Element) {
    const label = el.getAttribute('aria-label')?.trim()
    if (label) return label
    const ids = el.getAttribute('aria-labelledby')?.split(/\s+/).filter(Boolean) ?? []
    const text = ids
        .map((id) => el.ownerDocument.getElementById(id)?.textContent?.trim() ?? '')
        .join(' ')
        .trim()
    return text || el.getAttribute('title')?.trim() || ''
}

const hidden = (el: Element) => !!el.closest('[hidden], [aria-hidden="true"], [inert]')

const SELECTOR =
    'main, nav, aside, header, footer, form, section, search, [role="main"], [role="navigation"], [role="complementary"], ' +
    '[role="banner"], [role="contentinfo"], [role="form"], [role="region"], [role="search"]'

const LANDMARKS = new Set(['main', 'navigation', 'complementary', 'banner', 'contentinfo', 'form', 'region', 'search'])

/**
 * Looks for landmark mistakes: no main or more than one, several banners or contentinfos, landmarks
 * of the same kind with no name or the same name, and regions with no name. Returns the problems and,
 * unless `warn` is false, logs them in development. Meant for development and tests, not production.
 */
export function checkLandmarks(root: ParentNode = document, { warn = true }: { warn?: boolean } = {}) {
    const found: Landmark[] = []
    root.querySelectorAll(SELECTOR).forEach((el) => {
        const role = roleOf(el)
        if (role && LANDMARKS.has(role) && !hidden(el)) found.push({ el, role })
    })
    const of = (role: string) => found.filter((l) => l.role === role)
    const problems: string[] = []

    const mains = of('main')
    if (mains.length === 0) problems.push('No main landmark. Wrap the page\'s main content in <main>.')
    if (mains.length > 1) problems.push(`${mains.length} main landmarks. A page has one visible <main>.`)

    for (const role of ['banner', 'contentinfo']) {
        const count = of(role).length
        const tag = role === 'banner' ? '<header>' : '<footer>'
        if (count > 1) problems.push(`${count} ${role} landmarks. Only the page's top-level ${tag} should be one.`)
    }

    for (const role of ['navigation', 'complementary', 'form', 'region', 'search']) {
        const list = of(role)
        if (role === 'region') {
            for (const { el } of list) if (!nameOf(el)) problems.push(`A region (${el.tagName.toLowerCase()}) has no name. Add aria-label or aria-labelledby.`)
        }
        if (list.length < 2) continue
        const names = list.map(({ el }) => nameOf(el))
        if (names.some((n) => !n)) {
            problems.push(`${list.length} ${role} landmarks, and not all have a name. Name each one (aria-label="Main", "Footer"…) so they can be told apart.`)
        } else if (new Set(names.map((n) => n.toLowerCase())).size < names.length) {
            problems.push(`${list.length} ${role} landmarks share a name. Give each one a different name.`)
        }
    }

    if (warn && problems.length && isDev()) {
        console.warn(`Landmark check found ${problems.length} problem(s):\n- ${problems.join('\n- ')}`)
    }
    return problems
}

// Bundlers (Vite, webpack, Next, Nuxt) replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}
