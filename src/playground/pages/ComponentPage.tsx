import type { ComponentEntry } from '../registry'
import { PageTitle, StyleCard } from './shared'

export function ComponentPage({ component }: { component: ComponentEntry }) {
    return (
        <div className="mx-auto max-w-3xl px-6 py-16">
            <header>
                <p className="text-sm font-medium tracking-wider text-emerald-300 uppercase">{component.category}</p>
                <div className="mt-2">
                    <PageTitle title={component.name} />
                </div>
                <p className="mt-4 text-lg text-neutral-300">{component.intro}</p>
            </header>

            <section aria-labelledby="styles-heading" className="mt-12">
                <h2 id="styles-heading" className="text-2xl font-semibold text-white">
                    Styles
                </h2>
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                    {component.styles.map((style) => (
                        <StyleCard key={style.slug} component={component.slug} style={style} />
                    ))}
                </ul>
            </section>

            <section aria-labelledby="examples-heading" className="mt-16 border-t border-white/10 pt-12">
                <h2 id="examples-heading" className="mb-10 text-2xl font-semibold text-white">
                    Examples
                </h2>
                {/* The showcases title their demos with h2; inside this section they read as its siblings, which is fine for a playground */}
                <component.Showcase />
            </section>
        </div>
    )
}
