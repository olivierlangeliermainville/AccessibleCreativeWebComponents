import { Disclosure } from '../../../../components/Disclosure'
import { ring } from '../../types'

export function ReadMore() {
    return (
        <article className="max-w-prose rounded-xl border border-white/10 p-6">
            <h3 className="text-lg font-semibold">Why we hand-letter every sign</h3>
            <p className="mt-3 text-neutral-300">
                Most of the signs in our shop are painted by one person, with a brush and a lot of patience. It takes longer, and
                it shows.
            </p>
            <Disclosure className="group">
                <Disclosure.Panel className="mt-3 space-y-3 text-neutral-300 motion-safe:animate-fade-up">
                    <p>Every letter starts as a pencil sketch on tracing paper, which is pounced onto the board with chalk.</p>
                    <p>Then comes the paint: one coat for the shapes, a second for the edges, and a thin shadow last.</p>
                </Disclosure.Panel>
                <Disclosure.Trigger className={`mt-4 inline-flex cursor-pointer items-center gap-1 font-medium text-amber-300 hover:text-amber-200 ${ring}`}>
                    Read more
                    <span aria-hidden="true" className="transition-transform group-data-[open]:rotate-180">
                        ↓
                    </span>
                </Disclosure.Trigger>
            </Disclosure>
        </article>
    )
}
