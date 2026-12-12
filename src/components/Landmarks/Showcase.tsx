import { useState, type ReactNode } from 'react'
import { SkipLink, checkLandmarks } from '.'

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

const button = 'cursor-pointer rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200'

// A page with the usual mistakes, checked from a detached copy
const brokenPage = `
<header>Site header</header>
<nav>Pages</nav>
<nav>Posts</nav>
<div role="region">Promo</div>
<header>Second header</header>
<div>No main anywhere</div>`

function Problems({ list }: { list: string[] | null }) {
    if (list === null) return null
    return list.length === 0 ? (
        <p className="mt-3 text-emerald-300">No problems found.</p>
    ) : (
        <ul className="mt-3 list-disc space-y-1 ps-5 text-amber-300">
            {list.map((problem) => (
                <li key={problem}>{problem}</li>
            ))}
        </ul>
    )
}

function CheckDemo() {
    const [page, setPage] = useState<string[] | null>(null)
    const [broken, setBroken] = useState<string[] | null>(null)
    return (
        <div className="grid gap-8 sm:grid-cols-2">
            <div>
                <button type="button" className={button} onClick={() => setPage(checkLandmarks(document, { warn: false }))}>
                    Check this page
                </button>
                <Problems list={page} />
            </div>
            <div>
                <button
                    type="button"
                    className={`${button} bg-white/10 text-white hover:bg-white/20`}
                    onClick={() => {
                        const root = document.createElement('div')
                        root.innerHTML = brokenPage
                        setBroken(checkLandmarks(root, { warn: false }))
                    }}
                >
                    Check a broken page
                </button>
                <Problems list={broken} />
            </div>
        </div>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Landmarks showcase</h1>
                <p className="mt-2 text-neutral-400">
                    Landmarks are plain HTML (<code>&lt;header&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;main&gt;</code>,{' '}
                    <code>&lt;footer&gt;</code>): screen reader users jump between them like chapters. This library adds a skip
                    link and a check for the common mistakes.
                </p>
            </header>

            <Demo
                title="1. SkipLink"
                description="This playground starts with one: reload and press Tab. It appears on focus and moves focus into the main content, so the next Tab continues from there. Shown here always visible."
                props={`<SkipLink href="#content" className="fixed top-2 left-2 …" />`}
            >
                <SkipLink href="#content" hideUntilFocused={false} className="inline-block rounded bg-white px-3 py-2 text-black">
                    Skip to main content
                </SkipLink>
            </Demo>

            <Demo
                title="2. checkLandmarks()"
                description="Run it in development or in a test: it finds a missing or duplicate main, extra top-level headers and footers, repeated navs without distinct names and unnamed regions."
                props={`checkLandmarks()                 // logs problems in development\nexpect(checkLandmarks(document, { warn: false })).toEqual([])`}
            >
                <CheckDemo />
            </Demo>
        </div>
    )
}
