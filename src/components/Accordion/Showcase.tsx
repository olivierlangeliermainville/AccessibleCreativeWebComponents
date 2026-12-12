import type { ReactNode } from 'react'
import { Accordion } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4">{children}</div>
        </article>
    )
}

const items = [
    { value: 'one', label: 'What is this?', content: 'An accordion built from a single context, with full keyboard support.' },
    { value: 'two', label: 'Which keys work?', content: 'Arrow Up and Down move between triggers, Home and End jump to the first and last.' },
    { value: 'three', label: 'Can I style it?', content: 'Every part takes a className and any native div or button props.' },
]

function Items() {
    return items.map(({ value, label, content }) => (
        <Accordion.Item key={value} value={value} className="border-t border-white/20 last:border-b">
            <Accordion.Trigger className="w-full cursor-pointer py-3 text-start">{label}</Accordion.Trigger>
            <Accordion.Panel className="pb-4 text-neutral-400">
                <p>{content}</p>
            </Accordion.Panel>
        </Accordion.Item>
    ))
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Accordion showcase</h1>
                <p className="mt-2 text-neutral-400">
                    Each demo is one <code>&lt;Accordion&gt;</code> with different props. Try the arrow keys, Home and End.
                </p>
            </header>

            <Demo
                title="1. Single"
                description="Only one item can be open at a time. Opening another closes the current one."
                props={`<Accordion type="single">`}
            >
                <Accordion type="single">
                    <Items />
                </Accordion>
            </Demo>

            <Demo
                title="2. Multiple"
                description="Each item opens and closes on its own."
                props={`<Accordion type="multiple">`}
            >
                <Accordion type="multiple">
                    <Items />
                </Accordion>
            </Demo>

            <Demo
                title="3. Open by default"
                description="defaultValue picks which item starts open."
                props={`<Accordion type="single" defaultValue="two">`}
            >
                <Accordion type="single" defaultValue="two">
                    <Items />
                </Accordion>
            </Demo>
        </div>
    )
}
