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

const navLink = `text-muted hover:text-white aria-[current=page]:text-white ${ring}`

function Sidebar({ current, style }: { current: ComponentEntry; style?: string }) {
    const item = `block py-0.5 text-muted hover:text-white aria-[current=page]:text-white ${ring}`
    return (
        <nav aria-label="Components" className="border-b border-white/10 md:sticky md:top-0 md:max-h-screen md:w-48 md:shrink-0 md:overflow-y-auto md:border-r md:border-b-0">
            <p className="px-6 pt-6 pb-3 text-[11px] text-muted">Components</p>
            <ul className="flex gap-4 overflow-x-auto px-6 pb-4 md:flex-col md:gap-0">
                {components.map((component) => (
                    <li key={component.slug}>
                        <Link href={paths.component(component.slug)} current={component === current && !style} className={item}>
                            {component.name}
                        </Link>
                        {/* The open component lists its styles underneath */}
                        {component === current && (
                            <ul className="mb-1 hidden ps-3 md:block">
                                {component.styles.map((s) => (
                                    <li key={s.slug}>
                                        <Link href={paths.style(component.slug, s.slug)} current={s.slug === style} className={item}>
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
        <div className="flex min-h-screen flex-col bg-black text-neutral-400">
            {/* Hidden until focused; these classes only apply once it shows */}
            <SkipLink href="#content" className="fixed top-2 left-2 z-50 bg-white px-3 py-1.5 text-black">
                Skip to content
            </SkipLink>

            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-3">
                <Link href={paths.home} className={`text-white ${ring}`}>
                    Accessible Creative Components
                </Link>
                <nav aria-label="Main">
                    <ul className="flex flex-wrap gap-5">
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

            <footer className="border-t border-white/10 px-6 py-4 text-[11px] text-muted">
                @olilm/components · A temporary site while the library takes shape.
            </footer>
        </div>
    )
}
