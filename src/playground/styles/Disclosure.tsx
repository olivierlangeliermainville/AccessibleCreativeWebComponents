import { Disclosure } from '../../components/Disclosure'
import { ring, type StyleDef } from './types'

function ReadMore() {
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

function FaqCard({ question, children }: { question: string; children: React.ReactNode }) {
    return (
        <Disclosure className="group rounded-2xl border border-white/10 transition-colors duration-300 data-[open]:border-emerald-400/40 data-[open]:bg-emerald-400/5">
            <Disclosure.Trigger className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-4 text-start font-medium ${ring}`}>
                {question}
                {/* A plus made of two bars; the vertical one turns and fades to leave a minus */}
                <span aria-hidden="true" className="relative size-4 shrink-0">
                    <span className="absolute inset-x-0 top-1/2 h-0.5 -translate-y-1/2 rounded bg-current" />
                    <span className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 rounded bg-current transition-[rotate,opacity] duration-300 group-data-[open]:rotate-90 group-data-[open]:opacity-0" />
                </span>
            </Disclosure.Trigger>
            <Disclosure.Panel className="px-5 pb-5 text-neutral-400 motion-safe:animate-slide-down">{children}</Disclosure.Panel>
        </Disclosure>
    )
}

function Faq() {
    return (
        <div className="max-w-lg space-y-3">
            <FaqCard question="Is there a free trial?">
                <p>Yes, 14 days with every feature. No card needed.</p>
            </FaqCard>
            <FaqCard question="Can I change plans later?">
                <p>Any time. We prorate the difference to the day.</p>
            </FaqCard>
        </div>
    )
}

export const disclosureStyles: StyleDef[] = [
    {
        slug: 'read-more',
        name: 'Read more',
        kind: 'look',
        summary: 'The start of an article is always visible; the rest fades in below it. The button comes after the hidden text.',
        technique: [
            'Disclosure parts can go in any order, so the panel sits above its button.',
            'The button text stays “Read more”: aria-expanded already tells screen readers whether it is open.',
            'The arrow flips with group-data-[open], set on the root.',
        ],
        Demo: ReadMore,
    },
    {
        slug: 'faq-card',
        name: 'FAQ card',
        kind: 'motion',
        summary: 'Cards that tint when open, with a plus that morphs into a minus.',
        technique: [
            'The plus is two bars; the vertical one rotates and fades out.',
            'Each card is its own Disclosure, so several can be open. For one at a time, use Accordion.',
        ],
        Demo: Faq,
    },
]
