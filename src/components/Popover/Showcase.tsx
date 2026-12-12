import { useState, type ReactNode } from 'react'
import { Popover } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4 flex flex-wrap items-start gap-3">{children}</div>
        </article>
    )
}

const trigger =
    'cursor-pointer rounded-md bg-white/10 px-4 py-2 hover:bg-white/20 aria-expanded:bg-white/20 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const content =
    'absolute top-full left-0 z-10 mt-2 w-72 rounded-lg border border-white/10 bg-neutral-900 p-4 shadow-xl focus:outline-none'
const field = 'mt-1 block w-full rounded border border-white/20 bg-transparent px-2 py-1 text-sm'
const small = 'cursor-pointer rounded bg-white px-3 py-1 text-sm font-medium text-black'

function ShareDemo() {
    const [copied, setCopied] = useState(false)
    return (
        <Popover className="relative" onOpenChange={() => setCopied(false)}>
            <Popover.Trigger className={trigger}>Share</Popover.Trigger>
            <Popover.Content className={content}>
                <Popover.Title className="font-semibold">Share this page</Popover.Title>
                <label className="mt-3 block text-sm text-neutral-400">
                    Link
                    <input className={field} readOnly value="https://example.com/work/42" onFocus={(e) => e.target.select()} />
                </label>
                <div className="mt-3 flex items-center justify-between">
                    <span role="status" className="text-sm text-emerald-300">
                        {copied ? 'Copied' : ''}
                    </span>
                    <div className="flex gap-2">
                        <button type="button" className={small} onClick={() => setCopied(true)}>
                            Copy
                        </button>
                        <Popover.Close className="cursor-pointer rounded px-3 py-1 text-sm hover:bg-white/10">Done</Popover.Close>
                    </div>
                </div>
            </Popover.Content>
        </Popover>
    )
}

function FilterDemo() {
    const [sizes, setSizes] = useState<string[]>(['M'])
    const toggle = (size: string) => setSizes((s) => (s.includes(size) ? s.filter((x) => x !== size) : [...s, size]))
    return (
        <>
            <Popover className="relative">
                <Popover.Trigger className={trigger}>Filter{sizes.length ? ` (${sizes.length})` : ''}</Popover.Trigger>
                <Popover.Content className={content}>
                    <Popover.Title headingTag="h3" className="font-semibold">
                        Size
                    </Popover.Title>
                    <div className="mt-3 space-y-2 text-sm">
                        {['S', 'M', 'L', 'XL'].map((size) => (
                            <label key={size} className="flex items-center gap-2">
                                <input type="checkbox" checked={sizes.includes(size)} onChange={() => toggle(size)} /> {size}
                            </label>
                        ))}
                    </div>
                </Popover.Content>
            </Popover>
            <p className="self-center text-neutral-400">Showing {sizes.join(', ') || 'all sizes'}</p>
        </>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Popover showcase</h1>
                <p className="mt-2 text-neutral-400">
                    A non-modal dialog that opens on click: for content with fields or buttons, which a tooltip can't hold. The page
                    stays usable; Escape, a press outside or tabbing out closes it.
                </p>
            </header>

            <Demo
                title="1. Share"
                description="Focus moves to the first field. Escape or Done closes it and puts focus back on the trigger; clicking elsewhere closes it and leaves focus where you clicked."
                props={`<Popover>\n  <Popover.Trigger /> <Popover.Content> <Popover.Title /> … <Popover.Close />`}
            >
                <ShareDemo />
            </Demo>

            <Demo
                title="2. Filter"
                description="Checkboxes change the page while it's open. Tab past the last one and it closes behind you."
                props={`<Popover.Title headingTag="h3">Size</Popover.Title>`}
            >
                <FilterDemo />
            </Demo>
        </div>
    )
}
