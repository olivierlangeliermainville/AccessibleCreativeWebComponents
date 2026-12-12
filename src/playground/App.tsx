import { useEffect, useState, type ComponentType } from 'react'
import { SkipLink } from '../components/Landmarks'
import { Showcase as AccordionShowcase } from '../components/Accordion/Showcase'
import { Showcase as AlertShowcase } from '../components/Alert/Showcase'
import { Showcase as BreadcrumbShowcase } from '../components/Breadcrumb/Showcase'
import { Showcase as ButtonShowcase } from '../components/Button/Showcase'
import { Showcase as CarouselShowcase } from '../components/Carousel/Showcase'
import { Showcase as CheckboxShowcase } from '../components/Checkbox/Showcase'
import { Showcase as ComboboxShowcase } from '../components/Combobox/Showcase'
import { Showcase as DialogShowcase } from '../components/Dialog/Showcase'
import { Showcase as DisclosureShowcase } from '../components/Disclosure/Showcase'
import { Showcase as LandmarksShowcase } from '../components/Landmarks/Showcase'
import { Showcase as LinkShowcase } from '../components/Link/Showcase'
import { Showcase as MenuShowcase } from '../components/Menu/Showcase'
import { Showcase as MeterShowcase } from '../components/Meter/Showcase'
import { Showcase as PopoverShowcase } from '../components/Popover/Showcase'
import { Showcase as RadioGroupShowcase } from '../components/RadioGroup/Showcase'
import { Showcase as SliderShowcase } from '../components/Slider/Showcase'
import { Showcase as SwitchShowcase } from '../components/Switch/Showcase'
import { Showcase as TabsShowcase } from '../components/Tabs/Showcase'
import { Showcase as ToggleGroupShowcase } from '../components/ToggleGroup/Showcase'
import { Showcase as TooltipShowcase } from '../components/Tooltip/Showcase'
import { Showcase as TreeViewShowcase } from '../components/TreeView/Showcase'

// Add a component here and it shows up in the nav
const pages: { slug: string; name: string; Showcase: ComponentType }[] = [
    { slug: 'accordion', name: 'Accordion', Showcase: AccordionShowcase },
    { slug: 'alert', name: 'Alert', Showcase: AlertShowcase },
    { slug: 'breadcrumb', name: 'Breadcrumb', Showcase: BreadcrumbShowcase },
    { slug: 'button', name: 'Button', Showcase: ButtonShowcase },
    { slug: 'carousel', name: 'Carousel', Showcase: CarouselShowcase },
    { slug: 'checkbox', name: 'Checkbox', Showcase: CheckboxShowcase },
    { slug: 'combobox', name: 'Combobox', Showcase: ComboboxShowcase },
    { slug: 'dialog', name: 'Dialog', Showcase: DialogShowcase },
    { slug: 'disclosure', name: 'Disclosure', Showcase: DisclosureShowcase },
    { slug: 'landmarks', name: 'Landmarks', Showcase: LandmarksShowcase },
    { slug: 'link', name: 'Link', Showcase: LinkShowcase },
    { slug: 'menu', name: 'Menu', Showcase: MenuShowcase },
    { slug: 'meter', name: 'Meter', Showcase: MeterShowcase },
    { slug: 'popover', name: 'Popover', Showcase: PopoverShowcase },
    { slug: 'radio-group', name: 'Radio group', Showcase: RadioGroupShowcase },
    { slug: 'slider', name: 'Slider', Showcase: SliderShowcase },
    { slug: 'switch', name: 'Switch', Showcase: SwitchShowcase },
    { slug: 'tabs', name: 'Tabs', Showcase: TabsShowcase },
    { slug: 'toggle-group', name: 'ToggleGroup', Showcase: ToggleGroupShowcase },
    { slug: 'tooltip', name: 'Tooltip', Showcase: TooltipShowcase },
    { slug: 'tree-view', name: 'Tree view', Showcase: TreeViewShowcase },
]

function slugFromHash() {
    const slug = window.location.hash.replace(/^#\/?/, '')
    return pages.some((page) => page.slug === slug) ? slug : pages[0].slug
}

export function App() {
    const [slug, setSlug] = useState(slugFromHash)

    useEffect(() => {
        const onHashChange = () => {
            setSlug(slugFromHash())
            window.scrollTo(0, 0)
        }
        window.addEventListener('hashchange', onHashChange)
        return () => window.removeEventListener('hashchange', onHashChange)
    }, [])

    const current = pages.find((page) => page.slug === slug)!

    useEffect(() => {
        document.title = `${current.name} · Components`
    }, [current])

    return (
        <div className="min-h-screen bg-neutral-950 text-neutral-100 md:flex">
            {/* Hidden until focused; these classes only apply once it shows */}
            <SkipLink href="#content" className="fixed top-2 left-2 z-50 rounded bg-white px-3 py-2 text-black">
                Skip to content
            </SkipLink>

            <nav
                aria-label="Components"
                className="border-b border-white/10 md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:border-r md:border-b-0"
            >
                <p className="px-6 pt-6 pb-3 text-xs font-semibold tracking-wider text-neutral-500 uppercase">Components</p>
                <ul className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col">
                    {pages.map((page) => (
                        <li key={page.slug}>
                            <a
                                href={`#/${page.slug}`}
                                aria-current={page.slug === slug ? 'page' : undefined}
                                className="block rounded px-3 py-2 text-neutral-400 hover:bg-white/5 hover:text-neutral-100 aria-[current=page]:bg-white/10 aria-[current=page]:text-white"
                            >
                                {page.name}
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            <main id="content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
                <div className="mx-auto max-w-3xl px-6 py-16">
                    <current.Showcase key={current.slug} />
                </div>
            </main>
        </div>
    )
}
