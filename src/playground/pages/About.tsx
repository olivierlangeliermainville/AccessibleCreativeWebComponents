import { Link } from '../../components/Link'
import { paths } from '../router'
import { PageTitle } from './shared'

const link = 'underline underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

// Placeholder copy until the real about page is written
export function About() {
    return (
        <div className="mx-auto max-w-3xl px-6 py-16">
            <p className="mb-4 inline-block rounded-full bg-amber-300/15 px-3 py-1 text-sm text-amber-200">Temporary page</p>
            <PageTitle title="About" />
            <div className="mt-8 space-y-6 text-lg leading-relaxed text-neutral-300">
                <p>
                    Accessible Creative Components is a library of headless components for React and Vue. Each one follows a
                    pattern from the{' '}
                    <Link href="https://www.w3.org/WAI/ARIA/apg/" newTab external className={link}>
                        ARIA Authoring Practices Guide
                    </Link>
                    , and none of them ships any styles.
                </p>
                <p>
                    The idea is that accessibility shouldn’t limit how a site looks or moves. The components handle the parts that
                    are easy to get wrong (keyboard support, focus, ARIA states, live regions) and leave every pixel to you.
                </p>

                <h2 className="pt-4 text-2xl font-semibold text-white">How the site is organised</h2>
                <ul className="list-disc space-y-2 ps-6">
                    <li>
                        <Link href={paths.home} className={link}>
                            The home page
                        </Link>{' '}
                        lists every component, grouped by what it is for.
                    </li>
                    <li>Each component has a page with its examples and the props they use.</li>
                    <li>Each style has its own page: a live demo, and a few notes on the technique and on what keeps it accessible.</li>
                </ul>

                <h2 className="pt-4 text-2xl font-semibold text-white">Principles</h2>
                <ul className="list-disc space-y-2 ps-6">
                    <li>Native elements first: a button is a button, a link is a link, a checkbox is an input.</li>
                    <li>State is exposed as ARIA and data attributes, so any styling tool can use it.</li>
                    <li>Every animation respects reduced motion.</li>
                    <li>The same API in React and Vue.</li>
                </ul>

                <p className="text-neutral-400">
                    Using Vue? The{' '}
                    <a href="/vue.html" className={link}>
                        Vue playground
                    </a>{' '}
                    shows every component from <code>@olilm/components/vue</code>.
                </p>
            </div>
        </div>
    )
}
