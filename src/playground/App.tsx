import { useEffect, useRef } from 'react'
import { SkipLink } from '../components/Landmarks'
import { Link } from '../components/Link'
import { About } from './pages/About'
import { ComponentPage } from './pages/ComponentPage'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { ring } from './styles/types'
import { StylePage } from './pages/StylePage'
import { components, findComponent, type ComponentEntry } from './registry'
import { interceptLinks, parse, paths, redirectLegacyHash, usePathname, type Route } from './router'

function resolve(route: Route) {
    if (route.name === 'home') return { page: <Home /> }
    if (route.name === 'about') return { page: <About /> }
    if (route.name === 'component' || route.name === 'style') {
        const component = findComponent(route.slug)
        if (!component) return { page: <NotFound /> }
        if (route.name === 'component') return { page: <ComponentPage component={component} />, component }
        const style = component.styles.find((s) => s.slug === route.style)
        if (!style) return { page: <NotFound /> }
        return { page: <StylePage component={component} style={style} />, component, style: style.slug }
    }
    return { page: <NotFound /> }
}

const navLink = `rounded px-3 py-2 text-neutral-400 hover:text-white aria-[current=page]:text-white ${ring}`

function Sidebar({ current, style }: { current: ComponentEntry; style?: string }) {
    const item = `block rounded px-3 py-1.5 text-neutral-400 hover:bg-white/5 hover:text-neutral-100 aria-[current=page]:bg-white/10 aria-[current=page]:text-white ${ring}`
    return (
        <nav aria-label="Components" className="border-b border-white/10 md:sticky md:top-0 md:max-h-screen md:w-60 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0">
            <p className="px-6 pt-6 pb-3 text-xs font-semibold tracking-wider text-neutral-500 uppercase">Components</p>
            <ul className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col">
                {components.map((component) => (
                    <li key={component.slug}>
                        <Link href={paths.component(component.slug)} current={component === current && !style} className={item}>
                            {component.name}
                        </Link>
                        {/* The open component lists its styles underneath */}
                        {component === current && (
                            <ul className="hidden border-s border-white/10 ms-4 ps-2 md:block">
                                {component.styles.map((s) => (
                                    <li key={s.slug}>
                                        <Link href={paths.style(component.slug, s.slug)} current={s.slug === style} className={`${item} text-sm`}>
                                            {s.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </li>
                ))}
            </ul>
        </nav>
    )
}

export function App() {
    const pathname = usePathname()
    const route = parse(pathname)
    const { page, component, style } = resolve(route)
    const first = useRef(true)

    useEffect(() => {
        redirectLegacyHash()
        document.addEventListener('click', interceptLinks)
        return () => document.removeEventListener('click', interceptLinks)
    }, [])

    // After a client-side navigation, start at the top and put focus on the new page's heading,
    // as a full page load would. The first render keeps the browser's own behaviour.
    useEffect(() => {
        if (first.current) {
            first.current = false
            return
        }
        window.scrollTo(0, 0)
        document.querySelector<HTMLElement>('#content h1')?.focus()
    }, [pathname])

    return (
        <div className="flex min-h-screen flex-col bg-neutral-950 text-neutral-100">
            {/* Hidden until focused; these classes only apply once it shows */}
            <SkipLink href="#content" className="fixed top-2 left-2 z-50 rounded bg-white px-3 py-2 text-black">
                Skip to content
            </SkipLink>

            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
                <Link href={paths.home} className={`rounded font-semibold tracking-tight text-white ${ring}`}>
                    Accessible Creative Components
                </Link>
                <nav aria-label="Main">
                    <ul className="flex flex-wrap gap-1 text-sm">
                        <li>
                            <Link href={paths.home} current={route.name === 'home'} className={navLink}>
                                Components
                            </Link>
                        </li>
                        <li>
                            <Link href={paths.about} current={route.name === 'about'} className={navLink}>
                                About
                            </Link>
                        </li>
                        <li>
                            <a href="/vue.html" className={navLink}>
                                Vue playground
                            </a>
                        </li>
                    </ul>
                </nav>
            </header>

            <div className="flex-1 md:flex">
                {component && <Sidebar current={component} style={style} />}
                <main id="content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
                    {page}
                </main>
            </div>

            <footer className="border-t border-white/10 px-6 py-6 text-sm text-neutral-500">
                @olilm/components · A temporary site while the library takes shape.
            </footer>
        </div>
    )
}
