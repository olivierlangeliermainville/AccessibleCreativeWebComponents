import type { ComponentEntry } from '../registry'
import { PageTitle, StyleCard } from './shared'

export function ComponentPage({ component }: { component: ComponentEntry }) {
    return (
        <div className="mx-auto max-w-3xl px-6 py-14">
            <header>
                <p className="text-[11px] text-muted">{component.category}</p>
                <div className="mt-2">
                    <PageTitle title={component.name} />
                </div>
                <p className="mt-3 max-w-xl">{component.intro}</p>
            </header>

            <section aria-labelledby="styles-heading" className="mt-12">
                <h2 id="styles-heading" className="text-[11px] font-normal text-muted">
                    Styles
                </h2>
                <ul className="mt-3 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
                    {component.styles.map((style) => (
                        <StyleCard key={style.slug} component={component.slug} style={style} />
                    ))}
                </ul>
            </section>

            <section aria-labelledby="examples-heading" className="mt-14 border-t border-white/10 pt-10">
                <h2 id="examples-heading" className="mb-8 text-[11px] font-normal text-muted">
                    Examples
                </h2>
                {/* The showcases title their demos with h2; inside this section they read as its siblings, which is fine for a playground */}
                <component.Showcase />
            </section>
        </div>
    )
}
