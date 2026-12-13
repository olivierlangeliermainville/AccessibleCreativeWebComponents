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
        <h1 tabIndex={-1} className="text-lg font-normal text-white focus:outline-none">
            {children ?? title}
        </h1>
    )
}

export function KindBadge({ kind }: { kind: StyleDef['kind'] }) {
    return (
        <span className="inline-block border border-white/15 px-1.5 text-[11px] leading-4 text-muted">
            {kind === 'motion' ? 'Motion' : 'Look'}
        </span>
    )
}

// A card linking to one style. The whole card is clickable, but only the name is the link,
// so screen readers hear a short link name and the summary as plain text.
export function StyleCard({ component, style, headingLevel = 3 }: { component: string; style: StyleDef; headingLevel?: 2 | 3 }) {
    const Heading = headingLevel === 2 ? 'h2' : 'h3'
    return (
        <li className="group relative bg-black p-4 transition-colors hover:bg-neutral-950 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-white">
            <div className="flex items-center justify-between gap-3">
                <Heading className="font-normal text-white">
                    <Link href={paths.style(component, style.slug)} className="outline-none after:absolute after:inset-0">
                        {style.name}
                    </Link>
                </Heading>
                <KindBadge kind={style.kind} />
            </div>
            <p className="mt-1 text-muted">{style.summary}</p>
        </li>
    )
}
