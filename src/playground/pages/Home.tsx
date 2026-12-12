import { Link } from '../../components/Link'
import { categories, components } from '../registry'
import { paths } from '../router'
import { PageTitle } from './shared'
import { ring } from '../styles/types'

const styleCount = components.reduce((sum, c) => sum + c.styles.length, 0)

export function Home() {
    return (
        <div className="mx-auto max-w-6xl px-6 py-16">
            <header className="max-w-3xl">
                <p className="text-sm font-medium tracking-wider text-emerald-300 uppercase">@olilm/components</p>
                <div className="mt-3">
                    <PageTitle title="Home">Accessible components, styled any way you like</PageTitle>
                </div>
                <p className="mt-5 text-lg text-neutral-300">
                    Headless React and Vue components that follow the WAI-ARIA patterns. They bring the keyboard support, focus
                    handling and screen reader semantics; you bring the look. Each one comes with a few styles to show how far that
                    can go.
                </p>
                <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                    {[
                        [components.length, 'components'],
                        [styleCount, 'styles'],
                        [2, 'frameworks'],
                    ].map(([value, label]) => (
                        <div key={label} className="flex flex-col-reverse">
                            <dt className="text-sm text-neutral-400">{label}</dt>
                            <dd className="text-3xl font-semibold text-white">{value}</dd>
                        </div>
                    ))}
                </dl>
            </header>

            {categories.map((category) => {
                const list = components.filter((c) => c.category === category)
                if (list.length === 0) return null
                const id = `category-${category.toLowerCase()}`
                return (
                    <section key={category} aria-labelledby={id} className="mt-16">
                        <h2 id={id} className="text-sm font-semibold tracking-wider text-neutral-500 uppercase">
                            {category}
                        </h2>
                        <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {list.map((component) => (
                                <li key={component.slug} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition-colors hover:border-white/25">
                                    <h3 className="text-xl font-semibold text-white">
                                        <Link href={paths.component(component.slug)} className={`rounded hover:underline ${ring}`}>
                                            {component.name}
                                        </Link>
                                    </h3>
                                    <p className="mt-2 flex-1 text-neutral-400">{component.tagline}</p>
                                    <p className="sr-only" id={`${component.slug}-styles`}>
                                        {component.name} styles
                                    </p>
                                    <ul aria-labelledby={`${component.slug}-styles`} className="mt-4 flex flex-wrap gap-2">
                                        {component.styles.map((style) => (
                                            <li key={style.slug}>
                                                <Link
                                                    href={paths.style(component.slug, style.slug)}
                                                    className={`inline-block rounded-full border border-white/15 px-3 py-1 text-sm text-neutral-300 hover:border-white/40 hover:text-white ${ring}`}
                                                >
                                                    {style.name}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </li>
                            ))}
                        </ul>
                    </section>
                )
            })}
        </div>
    )
}
