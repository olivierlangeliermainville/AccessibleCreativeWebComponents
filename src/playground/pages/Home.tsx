import { Link } from '../../components/Link'
import { categories, components } from '../registry'
import { paths } from '../router'
import { PageTitle } from './shared'
import { ring } from '../styles/types'

const styleCount = components.reduce((sum, c) => sum + c.styles.length, 0)

export function Home() {
    return (
        <div className="mx-auto max-w-5xl px-6 py-14">
            <header className="max-w-xl">
                <p className="text-[11px] text-muted">@olilm/components</p>
                <div className="mt-2">
                    <PageTitle title="Home">Accessible components, styled any way you like</PageTitle>
                </div>
                <p className="mt-3">
                    Headless React and Vue components that follow the WAI-ARIA patterns. They bring the keyboard support, focus
                    handling and screen reader semantics; you bring the look. Each one comes with a few styles to show how far that
                    can go.
                </p>
                <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
                    {[
                        [components.length, 'components'],
                        [styleCount, 'styles'],
                        [2, 'frameworks'],
                    ].map(([value, label]) => (
                        <div key={label} className="flex flex-col-reverse">
                            <dt className="text-[11px] text-muted">{label}</dt>
                            <dd className="text-white">{value}</dd>
                        </div>
                    ))}
                </dl>
            </header>

            {categories.map((category) => {
                const list = components.filter((c) => c.category === category)
                if (list.length === 0) return null
                const id = `category-${category.toLowerCase()}`
                return (
                    <section key={category} aria-labelledby={id} className="mt-14">
                        <h2 id={id} className="text-[11px] font-normal text-muted">
                            {category}
                        </h2>
                        <ul className="mt-3 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
                            {list.map((component) => (
                                <li key={component.slug} className="flex flex-col bg-black p-4 transition-colors hover:bg-neutral-950">
                                    <h3 className="font-normal text-white">
                                        <Link href={paths.component(component.slug)} className={`underline-offset-4 hover:underline ${ring}`}>
                                            {component.name}
                                        </Link>
                                    </h3>
                                    <p className="mt-1 flex-1 text-muted">{component.tagline}</p>
                                    <p className="sr-only" id={`${component.slug}-styles`}>
                                        {component.name} styles
                                    </p>
                                    <ul aria-labelledby={`${component.slug}-styles`} className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                                        {component.styles.map((style) => (
                                            <li key={style.slug}>
                                                <Link
                                                    href={paths.style(component.slug, style.slug)}
                                                    className={`text-muted underline-offset-4 hover:text-white hover:underline ${ring}`}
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
