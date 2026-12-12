import { Accordion } from '../../../../components/Accordion'
import { ring } from '../../types'
import { faq } from '../shared'

export function Cards() {
    return (
        <Accordion type="multiple" className="space-y-3">
            {faq.map(({ value, label, content }) => (
                <Accordion.Item
                    key={value}
                    value={value}
                    className="rounded-xl border border-white/10 bg-white/[0.03] transition-colors has-[[aria-expanded=true]]:border-sky-400/40 has-[[aria-expanded=true]]:bg-sky-400/5"
                >
                    <Accordion.Trigger className={`group flex w-full cursor-pointer items-center justify-between gap-4 rounded-xl px-5 py-4 text-start font-medium ${ring}`}>
                        {label}
                        <span
                            aria-hidden="true"
                            className="grid size-7 shrink-0 place-items-center rounded-full bg-white/10 text-lg transition-transform group-aria-expanded:rotate-45 group-aria-expanded:bg-sky-400 group-aria-expanded:text-black"
                        >
                            +
                        </span>
                    </Accordion.Trigger>
                    <Accordion.Panel className="px-5 pb-5 text-neutral-400">
                        <p>{content}</p>
                    </Accordion.Panel>
                </Accordion.Item>
            ))}
        </Accordion>
    )
}
