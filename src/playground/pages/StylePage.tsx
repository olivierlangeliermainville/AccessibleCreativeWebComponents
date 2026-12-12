import { Breadcrumb } from '../../components/Breadcrumb'
import { Link } from '../../components/Link'
import type { ComponentEntry } from '../registry'
import { paths } from '../router'
import type { StyleDef } from '../styles/types'
import { KindBadge, PageTitle } from './shared'
import { ring } from '../styles/types'

const crumb = `text-neutral-400 underline-offset-4 hover:text-white hover:underline aria-[current=page]:text-white aria-[current=page]:no-underline ${ring}`

export function StylePage({ component, style }: { component: ComponentEntry; style: StyleDef }) {
    const index = component.styles.indexOf(style)
    const prev = component.styles[index - 1]
    const next = component.styles[index + 1]

    return (
        <div className="mx-auto max-w-4xl px-6 py-12">
            <Breadcrumb listClassName="flex flex-wrap items-center gap-2 text-sm [&>li]:flex [&>li]:items-center [&>li]:gap-2" separator={<span className="text-neutral-600">/</span>}>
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
                <p className="mt-1 text-neutral-500">{component.name} style</p>
                <p className="mt-4 max-w-2xl text-lg text-neutral-300">{style.summary}</p>
            </header>

            <section aria-label="Demo" className="mt-10 rounded-2xl border border-white/10 bg-neutral-900/60 p-8 md:p-12">
                {/* Keyed so the demo starts fresh when you move between styles */}
                <style.Demo key={`${component.slug}/${style.slug}`} />
            </section>

            <section aria-labelledby="technique-heading" className="mt-12">
                <h2 id="technique-heading" className="text-2xl font-semibold text-white">
                    How it works
                </h2>
                <ul className="mt-4 list-disc space-y-2 ps-6 text-neutral-300">
                    {style.technique.map((line) => (
                        <li key={line}>{line}</li>
                    ))}
                    {style.kind === 'motion' && <li>With reduced motion turned on, the states stay the same and the movement goes away.</li>}
                </ul>
            </section>

            <nav aria-label={`${component.name} styles`} className="mt-16 grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2">
                {prev ? (
                    <Link href={paths.style(component.slug, prev.slug)} className={`rounded-xl border border-white/10 p-4 hover:border-white/30 ${ring}`}>
                        <span className="block text-sm text-neutral-500">Previous style</span>
                        <span className="font-medium text-white">← {prev.name}</span>
                    </Link>
                ) : (
                    <Link href={paths.component(component.slug)} className={`rounded-xl border border-white/10 p-4 hover:border-white/30 ${ring}`}>
                        <span className="block text-sm text-neutral-500">Back to</span>
                        <span className="font-medium text-white">← All {component.name} examples</span>
                    </Link>
                )}
                {next && (
                    <Link href={paths.style(component.slug, next.slug)} className={`rounded-xl border border-white/10 p-4 text-end hover:border-white/30 sm:col-start-2 ${ring}`}>
                        <span className="block text-sm text-neutral-500">Next style</span>
                        <span className="font-medium text-white">{next.name} →</span>
                    </Link>
                )}
            </nav>
        </div>
    )
}
