import { Breadcrumb } from '../../components/Breadcrumb'
import { paths } from '../router'
import { ring, type StyleDef } from './types'

// The trail is this page's real one, so every link goes somewhere
const trail = [
    { href: paths.home, label: 'Home' },
    { href: paths.component('breadcrumb'), label: 'Breadcrumb' },
]

const list = 'flex flex-wrap items-center gap-2 text-sm [&>li]:flex [&>li]:items-center [&>li]:gap-2'

function Pills() {
    const pill = `rounded-full border border-white/10 bg-white/5 px-3 py-1 text-neutral-300 hover:border-white/30 hover:text-white aria-[current=page]:border-violet-400/50 aria-[current=page]:bg-violet-400/15 aria-[current=page]:text-violet-100 ${ring}`
    return (
        <Breadcrumb listClassName={list} separator={<span className="text-neutral-600">›</span>}>
            {trail.map((page) => (
                <Breadcrumb.Item key={page.label} href={page.href} className={pill}>
                    {page.label}
                </Breadcrumb.Item>
            ))}
            <Breadcrumb.Item href={paths.style('breadcrumb', 'pills')} current className={pill}>
                Pills
            </Breadcrumb.Item>
        </Breadcrumb>
    )
}

function Sweep() {
    // A background underline that grows from the start edge on hover and focus
    const sweep =
        'bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat pb-0.5 text-neutral-300 ' +
        'transition-[background-size,color] duration-300 hover:bg-[length:100%_2px] hover:text-white focus-visible:bg-[length:100%_2px] rtl:bg-[position:100%_100%] ' +
        `aria-[current=page]:text-white aria-[current=page]:bg-[length:100%_2px] ${ring}`
    return (
        <Breadcrumb listClassName={`${list} text-base`} separator="/">
            {trail.map((page) => (
                <Breadcrumb.Item key={page.label} href={page.href} className={sweep}>
                    {page.label}
                </Breadcrumb.Item>
            ))}
            <Breadcrumb.Item href={paths.style('breadcrumb', 'underline-sweep')} current className={sweep}>
                Underline sweep
            </Breadcrumb.Item>
        </Breadcrumb>
    )
}

export const breadcrumbStyles: StyleDef[] = [
    {
        slug: 'pills',
        name: 'Pills',
        kind: 'look',
        summary: 'Each step is a chip, and the current page is tinted. These are the real links to this page.',
        technique: [
            'The current page is styled from aria-current=page, which Breadcrumb sets for you.',
            'The › separator is decoration: Breadcrumb hides it from screen readers.',
        ],
        Demo: Pills,
    },
    {
        slug: 'underline-sweep',
        name: 'Underline sweep',
        kind: 'motion',
        summary: 'An underline grows under each link on hover or focus. The current page keeps a full one.',
        technique: [
            'The underline is a background image, so its width can transition with background-size.',
            'It starts at the right edge in right-to-left pages.',
            'Focus shows the same sweep as hover, plus the usual outline.',
        ],
        Demo: Sweep,
    },
]
