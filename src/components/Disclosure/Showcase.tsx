import { useState, type ReactNode } from 'react'
import { Disclosure } from '.'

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

const trigger =
    'inline-flex cursor-pointer items-center gap-2 rounded px-3 py-2 hover:bg-white/5 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function Chevron() {
    return (
        <span aria-hidden="true" className="inline-block transition-transform group-data-[open]:rotate-90">
            ▶
        </span>
    )
}

function ControlledDemo() {
    const [open, setOpen] = useState(false)
    return (
        <>
            <div className="mb-3 flex gap-2 text-sm">
                <button type="button" className="cursor-pointer rounded bg-white/10 px-3 py-1" onClick={() => setOpen(true)}>
                    Expand
                </button>
                <button type="button" className="cursor-pointer rounded bg-white/10 px-3 py-1" onClick={() => setOpen(false)}>
                    Collapse
                </button>
                <span className="self-center text-neutral-400">open is {String(open)}</span>
            </div>
            <Disclosure open={open} onOpenChange={setOpen} className="group">
                <Disclosure.Trigger className={trigger}>
                    <Chevron /> Shipping details
                </Disclosure.Trigger>
                <Disclosure.Panel className="px-3 pt-2 text-neutral-400">
                    <p>Ships in 2 to 3 business days. Free returns within 30 days.</p>
                </Disclosure.Panel>
            </Disclosure>
        </>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Disclosure showcase</h1>
                <p className="mt-2 text-neutral-400">
                    One button that shows and hides one panel. For a group, use Accordion.
                </p>
            </header>

            <Demo
                title="1. Basic"
                description="The root gets data-open, so the chevron rotates with group-data-[open]:rotate-90. No state needed."
                props={`<Disclosure className="group">`}
            >
                <Disclosure className="group">
                    <Disclosure.Trigger className={trigger}>
                        <Chevron /> Show transcript
                    </Disclosure.Trigger>
                    <Disclosure.Panel className="px-3 pt-2 text-neutral-400">
                        <p>Hello and welcome. Today we're looking at accessible components…</p>
                    </Disclosure.Panel>
                </Disclosure>
            </Demo>

            <Demo
                title="2. Open by default, icon from state"
                description="A function child gets { open } to swap an icon. The text stays the same: aria-expanded already tells screen readers."
                props={`<Disclosure defaultOpen>\n  <Disclosure.Trigger>{({ open }) => …}</Disclosure.Trigger>`}
            >
                <Disclosure defaultOpen>
                    <Disclosure.Trigger className={trigger}>
                        {({ open }) => (
                            <>
                                <span aria-hidden="true" className="w-3 text-center">{open ? '−' : '+'}</span> Ingredients
                            </>
                        )}
                    </Disclosure.Trigger>
                    <Disclosure.Panel className="px-3 pt-2 text-neutral-400">
                        <ul className="list-disc ps-5">
                            <li>2 cups flour</li>
                            <li>1 cup sugar</li>
                            <li>3 eggs</li>
                        </ul>
                    </Disclosure.Panel>
                </Disclosure>
            </Demo>

            <Demo
                title="3. Controlled"
                description="open and onOpenChange put the state in your hands, so other controls can open or close it."
                props={`<Disclosure open={open} onOpenChange={setOpen}>`}
            >
                <ControlledDemo />
            </Demo>
        </div>
    )
}
