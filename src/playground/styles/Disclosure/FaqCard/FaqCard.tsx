import { Disclosure } from '../../../../components/Disclosure'
import { ring } from '../../types'

function QuestionCard({ question, children }: { question: string; children: React.ReactNode }) {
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

export function FaqCard() {
    return (
        <div className="max-w-lg space-y-3">
            <QuestionCard question="Is there a free trial?">
                <p>Yes, 14 days with every feature. No card needed.</p>
            </QuestionCard>
            <QuestionCard question="Can I change plans later?">
                <p>Any time. We prorate the difference to the day.</p>
            </QuestionCard>
        </div>
    )
}
