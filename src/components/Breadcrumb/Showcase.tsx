import type { ReactNode } from 'react'
import { Breadcrumb } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4">{children}</div>
        </article>
    )
}

const list = 'flex flex-wrap items-center gap-x-2 text-sm [&>li]:flex [&>li]:items-center [&>li]:gap-2'
const crumb =
    'text-neutral-400 underline-offset-4 hover:text-white hover:underline aria-[current=page]:text-white aria-[current=page]:no-underline ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const trail = [
    { href: '#/breadcrumb', label: 'Home' },
    { href: '#/breadcrumb', label: 'Work' },
    { href: '#/breadcrumb', label: 'Branding' },
]

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Breadcrumb showcase</h1>
                <p className="mt-2 text-neutral-400">
                    A labelled nav landmark around an ordered list. Screen readers hear “Breadcrumb, navigation, list, 4 items”
                    and the last one as “current page”. Separators are drawn but never read.
                </p>
            </header>

            <Demo
                title="1. Slash separators"
                description="The current page stays a link with aria-current, as in the WAI-ARIA example."
                props={`<Breadcrumb separator="/">\n  <Breadcrumb.Item href="/">Home</Breadcrumb.Item> …\n  <Breadcrumb.Item href="/work/brand-refresh" current>Brand refresh</Breadcrumb.Item>`}
            >
                <Breadcrumb separator="/" listClassName={list}>
                    {trail.map((page) => (
                        <Breadcrumb.Item key={page.label} href={page.href} className={crumb}>
                            {page.label}
                        </Breadcrumb.Item>
                    ))}
                    <Breadcrumb.Item href="#/breadcrumb" current className={crumb}>
                        Brand refresh
                    </Breadcrumb.Item>
                </Breadcrumb>
            </Demo>

            <Demo
                title="2. Icon separators, current as text"
                description="Any element as the separator; it's hidden from screen readers. Without href, the current item renders as plain text."
                props={`<Breadcrumb separator={<Chevron />}>\n  … <Breadcrumb.Item current>Brand refresh</Breadcrumb.Item>`}
            >
                <Breadcrumb
                    listClassName={list}
                    separator={
                        <svg viewBox="0 0 16 16" className="size-3 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="m6 3 5 5-5 5" />
                        </svg>
                    }
                >
                    {trail.map((page) => (
                        <Breadcrumb.Item key={page.label} href={page.href} className={crumb}>
                            {page.label}
                        </Breadcrumb.Item>
                    ))}
                    <Breadcrumb.Item current className="text-white">
                        Brand refresh
                    </Breadcrumb.Item>
                </Breadcrumb>
            </Demo>
        </div>
    )
}
