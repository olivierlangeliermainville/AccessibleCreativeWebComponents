import type { ReactNode } from 'react'
import { Tooltip } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4 flex flex-wrap items-center gap-3">{children}</div>
        </article>
    )
}

const root = 'relative inline-flex'
const button =
    'cursor-pointer rounded-md bg-white/10 px-3 py-2 hover:bg-white/20 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
// pb-2 on the tip, not a margin, so the pointer never crosses a gap that belongs to neither
const content =
    'absolute bottom-full left-1/2 z-10 -translate-x-1/2 pb-2 whitespace-nowrap ' +
    '[&>span]:block [&>span]:rounded [&>span]:bg-white [&>span]:px-2 [&>span]:py-1 [&>span]:text-sm [&>span]:text-black'

function Tip({ label, tip, kind, children }: { label?: string; tip: string; kind?: 'label' | 'description'; children?: ReactNode }) {
    return (
        <Tooltip className={root} kind={kind}>
            <Tooltip.Trigger className={button}>{children ?? label}</Tooltip.Trigger>
            <Tooltip.Content className={content}>
                <span>{tip}</span>
            </Tooltip.Content>
        </Tooltip>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Tooltip showcase</h1>
                <p className="mt-2 text-neutral-400">
                    Short, non-interactive hints that meet WCAG 1.4.13: you can move the pointer onto them, they stay until you
                    leave, and Escape hides them without moving focus.
                </p>
            </header>

            <Demo
                title="1. Description"
                description="Hover waits half a second; Tab shows it at once. The trigger is described by the tooltip even while it's hidden, so screen readers don't need the hover."
                props={`<Tooltip>\n  <Tooltip.Trigger>Save</Tooltip.Trigger>\n  <Tooltip.Content>Saves to your drafts</Tooltip.Content>`}
            >
                <Tip label="Save" tip="Saves to your drafts" />
                <Tip label="Publish" tip="Visible to everyone with the link" />
            </Demo>

            <Demo
                title="2. Icon buttons"
                description={'kind="label" makes the tooltip the button\'s name. Move across the row: once one is showing, the next appears without waiting, and only one shows at a time.'}
                props={`<Tooltip kind="label">\n  <Tooltip.Trigger><BoldIcon aria-hidden="true" /></Tooltip.Trigger>\n  <Tooltip.Content>Bold</Tooltip.Content>`}
            >
                <div className="flex gap-1">
                    <Tip kind="label" tip="Bold (Ctrl+B)">
                        <b aria-hidden="true">B</b>
                    </Tip>
                    <Tip kind="label" tip="Italic (Ctrl+I)">
                        <i aria-hidden="true">I</i>
                    </Tip>
                    <Tip kind="label" tip="Underline (Ctrl+U)">
                        <u aria-hidden="true">U</u>
                    </Tip>
                </div>
            </Demo>

            <Demo
                title="3. Hoverable and dismissible"
                description="Move the pointer up onto the tooltip: it stays. Press Escape: it hides, focus doesn't move, and it stays hidden until you leave and come back."
                props={`<Tooltip closeDelay={300}>`}
            >
                <Tooltip className={root} closeDelay={300}>
                    <Tooltip.Trigger className={button}>Pricing details</Tooltip.Trigger>
                    <Tooltip.Content className={content}>
                        <span>Billed yearly. Prices exclude tax.</span>
                    </Tooltip.Content>
                </Tooltip>
            </Demo>
        </div>
    )
}
