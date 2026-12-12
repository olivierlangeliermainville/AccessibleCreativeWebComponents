import { Accordion } from '../../../../components/Accordion'
import { ring } from '../../types'
import { faq } from '../shared'

export function SlideDown() {
    return (
        <Accordion type="single" defaultValue="shipping" className="divide-y divide-white/10 border-y border-white/10">
            {faq.map(({ value, label, content }) => (
                <Accordion.Item key={value} value={value}>
                    <Accordion.Trigger className={`group flex w-full cursor-pointer items-center justify-between py-4 text-start ${ring}`}>
                        {label}
                        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 transition-transform duration-300 group-aria-expanded:rotate-180" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="m3 6 5 5 5-5" />
                        </svg>
                    </Accordion.Trigger>
                    <Accordion.Panel className="pb-4 text-neutral-400 motion-safe:animate-slide-down">
                        <p>{content}</p>
                    </Accordion.Panel>
                </Accordion.Item>
            ))}
        </Accordion>
    )
}
