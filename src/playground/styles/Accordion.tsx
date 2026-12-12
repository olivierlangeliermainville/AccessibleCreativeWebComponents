import { Accordion } from '../../components/Accordion'
import { ring, type StyleDef } from './types'

const faq = [
    { value: 'shipping', label: 'How long does shipping take?', content: 'Two to five business days in Canada, a little longer elsewhere.' },
    { value: 'returns', label: 'Can I return an order?', content: 'Yes, within 30 days. The return label is in the box.' },
    { value: 'gift', label: 'Do you gift wrap?', content: 'Every order ships in recycled paper. Add a note at checkout.' },
]

function Cards() {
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

function SlideDown() {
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

export const accordionStyles: StyleDef[] = [
    {
        slug: 'cards',
        name: 'Cards',
        kind: 'look',
        summary: 'Each item is its own card. The open card lights up and its plus turns into a cross.',
        technique: [
            'The item reads the trigger state with has-[[aria-expanded=true]], so no extra state is needed.',
            'The icon rotates with group-aria-expanded:rotate-45 on the trigger.',
            'type="multiple" lets several cards stay open.',
        ],
        Demo: Cards,
    },
    {
        slug: 'slide-down',
        name: 'Slide down',
        kind: 'motion',
        summary: 'The panel unrolls from the top while the chevron flips.',
        technique: [
            'The panel uses the hidden attribute, so a CSS keyframe runs each time it is shown.',
            'The keyframe animates clip-path and translate, which never shift the layout.',
            'motion-safe: drops the animation for people who ask for reduced motion.',
        ],
        Demo: SlideDown,
    },
]
