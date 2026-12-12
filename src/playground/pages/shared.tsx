import { useEffect, type ReactNode } from 'react'
import { Link } from '../../components/Link'
import { paths } from '../router'
import type { StyleDef } from '../styles/types'

// Every page has one of these. It sets the tab title, and the app moves focus here after a
// client-side navigation (tabIndex -1), so screen readers announce the new page.
export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
    useEffect(() => {
        document.title = `${title} · Accessible Creative Components`
    }, [title])
    return (
        <h1 tabIndex={-1} className="text-4xl font-bold tracking-tight text-white focus:outline-none md:text-5xl">
            {children ?? title}
        </h1>
    )
}

export function KindBadge({ kind }: { kind: StyleDef['kind'] }) {
    return (
        <span
            className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                kind === 'motion' ? 'bg-fuchsia-400/15 text-fuchsia-200' : 'bg-sky-400/15 text-sky-200'
            }`}
        >
            {kind === 'motion' ? 'Motion' : 'Look'}
        </span>
    )
}

// A card linking to one style. The whole card is clickable, but only the name is the link,
// so screen readers hear a short link name and the summary as plain text.
export function StyleCard({ component, style, headingLevel = 3 }: { component: string; style: StyleDef; headingLevel?: 2 | 3 }) {
    const Heading = headingLevel === 2 ? 'h2' : 'h3'
    return (
        <li className="group relative rounded-xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-white/30 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-white">
            <div className="flex items-center justify-between gap-3">
                <Heading className="font-semibold text-white">
                    <Link href={paths.style(component, style.slug)} className="outline-none after:absolute after:inset-0 after:rounded-xl">
                        {style.name}
                    </Link>
                </Heading>
                <KindBadge kind={style.kind} />
            </div>
            <p className="mt-2 text-sm text-neutral-400">{style.summary}</p>
        </li>
    )
}
