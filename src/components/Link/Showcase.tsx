import type { ReactNode } from 'react'
import { Link } from '.'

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

// Underlined by default: color alone doesn't mark a link (WCAG 1.4.1)
const link =
    'underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ' +
    'aria-[current=page]:font-semibold aria-[current=page]:no-underline ' +
    "data-[external]:after:content-['_↗'] data-[disabled]:cursor-not-allowed data-[disabled]:no-underline data-[disabled]:opacity-50"

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Link showcase</h1>
                <p className="mt-2 text-neutral-400">
                    Always a real <code>&lt;a&gt;</code>: middle-click, “copy link” and the screen reader links list keep working.
                    For actions, use a Button.
                </p>
            </header>

            <Demo
                title="1. Current page"
                description={'current sets aria-current="page", so screen readers say "current page". Style it from the attribute.'}
                props={`<Link href="/work" current>Work</Link>`}
            >
                <nav aria-label="Site">
                    <ul className="flex gap-6">
                        <li><Link className={link} href="#/link">Home</Link></li>
                        <li><Link className={link} href="#/link" current>Work</Link></li>
                        <li><Link className={link} href="#/link">About</Link></li>
                    </ul>
                </nav>
            </Demo>

            <Demo
                title="2. New tab and external"
                description="newTab adds target and a safe rel, and tells screen readers it opens a new tab. external adds data-external, used here for the ↗."
                props={`<Link href="https://www.w3.org/WAI/ARIA/apg/" newTab external>ARIA Authoring Practices</Link>`}
            >
                <p className="text-neutral-300">
                    Built from the{' '}
                    <Link className={link} href="https://www.w3.org/WAI/ARIA/apg/" newTab external>
                        ARIA Authoring Practices
                    </Link>
                    .
                </p>
            </Demo>

            <Demo
                title="3. Unavailable"
                description="Links have no disabled state. This one stays readable as a link (aria-disabled) but has no href, so it can't be followed or tabbed to."
                props={`<Link href="/checkout" disabled>Checkout</Link>`}
            >
                <p className="text-neutral-300">
                    Your cart is empty. <Link className={link} href="#/link" disabled>Checkout</Link>
                </p>
            </Demo>
        </div>
    )
}
