import { useRef } from 'react'
import { Breadcrumb } from '../../components/Breadcrumb'
import { Link } from '../../components/Link'
import type { ComponentEntry } from '../registry'
import { paths } from '../router'
import type { StyleDef } from '../styles/types'
import { FullscreenButton } from './Fullscreen'
import { useFullscreen } from './useFullscreen'
import { KindBadge, PageTitle } from './shared'
import { ring } from '../styles/types'

const crumb = `text-muted underline-offset-4 hover:text-white hover:underline aria-[current=page]:text-white aria-[current=page]:no-underline ${ring}`

export function StylePage({ component, style }: { component: ComponentEntry; style: StyleDef }) {
    const index = component.styles.indexOf(style)
    const prev = component.styles[index - 1]
    const next = component.styles[index + 1]
    const demo = useRef<HTMLElement>(null)
    const fullscreen = useFullscreen(demo)

    return (
        <div className="mx-auto max-w-4xl px-6 py-10">
            <Breadcrumb listClassName="flex flex-wrap items-center gap-2 text-[11px] [&>li]:flex [&>li]:items-center [&>li]:gap-2" separator={<span className="text-neutral-700">/</span>}>
                <Breadcrumb.Item href={paths.home} className={crumb}>
                    Home
                </Breadcrumb.Item>
                <Breadcrumb.Item href={paths.component(component.slug)} className={crumb}>
                    {component.name}
                </Breadcrumb.Item>
                <Breadcrumb.Item href={paths.style(component.slug, style.slug)} current className={crumb}>
                    {style.name}
                </Breadcrumb.Item>
            </Breadcrumb>

            <header className="mt-8">
                <div className="flex flex-wrap items-center gap-3">
                    <PageTitle title={`${style.name} ${component.name}`}>{style.name}</PageTitle>
                    <KindBadge kind={style.kind} />
                </div>
                <p className="text-[11px] text-muted">{component.name} style</p>
                <p className="mt-3 max-w-xl">{style.summary}</p>
            </header>

            {/* Full screen, it fills the screen and centres the demo. A demo can grow too, with group-data-[fullscreen]/demo:h-full */}
            <section
                ref={demo}
                aria-label="Demo"
                data-fullscreen={fullscreen || undefined}
                className="group/demo relative mt-8 border border-white/10 bg-neutral-950 p-8 md:p-12 data-[fullscreen]:flex data-[fullscreen]:flex-col data-[fullscreen]:justify-center data-[fullscreen]:overflow-auto"
            >
                <FullscreenButton target={demo} active={fullscreen} className="absolute end-2 top-2 z-20" />
                {/* Keyed so the demo starts fresh when you move between styles */}
                <style.Demo key={`${component.slug}/${style.slug}`} />
            </section>

            <section aria-labelledby="technique-heading" className="mt-12">
                <h2 id="technique-heading" className="text-[11px] font-normal text-muted">
                    How it works
                </h2>
                <ul className="mt-3 max-w-xl list-disc space-y-1 ps-4 marker:text-neutral-700">
                    {style.technique.map((line) => (
                        <li key={line}>{line}</li>
                    ))}
                    {style.kind === 'motion' && <li>With reduced motion turned on, the states stay the same and the movement goes away.</li>}
                </ul>
            </section>

            <nav aria-label={`${component.name} styles`} className="mt-14 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
                {prev ? (
                    <Link href={paths.style(component.slug, prev.slug)} className={`group ${ring}`}>
                        <span className="block text-[11px] text-muted">Previous style</span>
                        <span className="text-neutral-400 group-hover:text-white">← {prev.name}</span>
                    </Link>
                ) : (
                    <Link href={paths.component(component.slug)} className={`group ${ring}`}>
                        <span className="block text-[11px] text-muted">Back to</span>
                        <span className="text-neutral-400 group-hover:text-white">← All {component.name} examples</span>
                    </Link>
                )}
                {next && (
                    <Link href={paths.style(component.slug, next.slug)} className={`group text-end sm:col-start-2 ${ring}`}>
                        <span className="block text-[11px] text-muted">Next style</span>
                        <span className="text-neutral-400 group-hover:text-white">{next.name} →</span>
                    </Link>
                )}
            </nav>
        </div>
    )
}
