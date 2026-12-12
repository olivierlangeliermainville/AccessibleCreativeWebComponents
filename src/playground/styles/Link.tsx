import { Link } from '../../components/Link'
import { paths } from '../router'
import { ring, type StyleDef } from './types'

function Highlight() {
    // A marker stroke behind the text that sweeps across on hover and focus
    const marker =
        'rounded-sm bg-[linear-gradient(var(--color-yellow-300),var(--color-yellow-300))] bg-[length:0%_100%] bg-no-repeat px-0.5 text-yellow-200 ' +
        'transition-[background-size,color] duration-300 ease-out hover:bg-[length:100%_100%] hover:text-black focus-visible:bg-[length:100%_100%] focus-visible:text-black ' +
        `underline decoration-yellow-300/50 underline-offset-4 hover:no-underline rtl:bg-right motion-reduce:transition-none ${ring}`
    return (
        <p className="max-w-prose text-lg leading-relaxed text-neutral-300">
            Read about <Link href={paths.about} className={marker}>how this library came to be</Link>, or go straight to the{' '}
            <Link href={paths.component('link')} className={marker}>Link examples</Link>. Each one is a real link you can open in a new tab.
        </p>
    )
}

function Nudge() {
    const arrow =
        `group inline-flex items-center gap-1.5 font-medium text-sky-300 hover:text-sky-200 ${ring} ` +
        'data-[external]:after:inline-block data-[external]:after:transition-transform data-[external]:after:content-[\'↗\'] ' +
        'hover:data-[external]:after:translate-x-0.5 hover:data-[external]:after:-translate-y-0.5 motion-reduce:after:transition-none'
    return (
        <ul className="space-y-3">
            <li>
                <Link href={paths.component('button')} className={arrow}>
                    Browse the Button styles
                    <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transition-none rtl:-scale-x-100">
                        →
                    </span>
                </Link>
            </li>
            <li>
                <Link href="https://www.w3.org/WAI/ARIA/apg/" newTab external className={arrow}>
                    ARIA Authoring Practices
                </Link>
            </li>
        </ul>
    )
}

export const linkStyles: StyleDef[] = [
    {
        slug: 'highlighter',
        name: 'Highlighter',
        kind: 'motion',
        summary: 'Links in running text get a marker stroke that sweeps in behind them.',
        technique: [
            'The marker is a background image whose width animates with background-size.',
            'Links keep an underline at rest, so they are not told apart by colour alone.',
            'Focus gets the full highlight as well as an outline.',
        ],
        Demo: Highlight,
    },
    {
        slug: 'arrow-nudge',
        name: 'Arrow nudge',
        kind: 'motion',
        summary: 'Arrows that lean in the direction of travel: forward for pages here, up and out for other sites.',
        technique: [
            'external sets data-external, so the ↗ is drawn with a pseudo-element only on links that leave the site.',
            'newTab tells screen reader users the link opens a new tab.',
            'The → flips in right-to-left pages.',
        ],
        Demo: Nudge,
    },
]
