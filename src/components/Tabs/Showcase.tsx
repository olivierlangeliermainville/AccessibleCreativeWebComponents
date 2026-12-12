import { useState, type ReactNode } from 'react'
import { Tabs } from '.'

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

const sections = [
    { value: 'overview', label: 'Overview', content: 'Tabs show one panel at a time. Hidden panels stay in the page, so their state is kept.' },
    { value: 'keyboard', label: 'Keyboard', content: 'Tab reaches the chosen tab, arrows move between tabs, Home and End jump to the ends, and Tab again goes into the panel.' },
    { value: 'styling', label: 'Styling', content: 'Style the chosen tab with aria-selected, for example aria-selected:bg-white in Tailwind.' },
    { value: 'soon', label: 'Coming soon', content: 'This tab is disabled, so arrow keys skip it.', disabled: true },
]

const tabClass =
    'cursor-pointer rounded-t px-4 py-2 text-neutral-400 hover:text-white ' +
    'aria-selected:bg-white/10 aria-selected:text-white ' +
    'disabled:cursor-not-allowed disabled:opacity-40 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

const panelClass = 'rounded-b rounded-tr bg-white/10 p-4 text-neutral-300 focus-visible:outline-2 focus-visible:outline-white'

function Parts() {
    return (
        <>
            <Tabs.List aria-label="About tabs" className="flex gap-1">
                {sections.map(({ value, label, disabled }) => (
                    <Tabs.Tab key={value} value={value} disabled={disabled} className={tabClass}>
                        {label}
                    </Tabs.Tab>
                ))}
            </Tabs.List>
            {sections.map(({ value, content }) => (
                <Tabs.Panel key={value} value={value} className={panelClass}>
                    <p>{content}</p>
                </Tabs.Panel>
            ))}
        </>
    )
}

function ControlledDemo() {
    const [value, setValue] = useState('keyboard')
    return (
        <>
            <Tabs value={value} onValueChange={setValue}>
                <Parts />
            </Tabs>
            <p className="mt-3 text-sm text-neutral-400">
                Current tab: <code>{value}</code>{' '}
                <button type="button" className="ml-2 cursor-pointer underline" onClick={() => setValue('overview')}>
                    Back to Overview
                </button>
            </p>
        </>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Tabs showcase</h1>
                <p className="mt-2 text-neutral-400">
                    Each demo is one <code>&lt;Tabs&gt;</code> with different props. Tab to a tab, then use the arrow keys, Home and End.
                </p>
            </header>

            <Demo
                title="1. Automatic"
                description="Arrow keys move focus and show the tab at once. Best when panels are quick to show."
                props={`<Tabs>`}
            >
                <Tabs>
                    <Parts />
                </Tabs>
            </Demo>

            <Demo
                title="2. Manual"
                description="Arrow keys only move focus; Enter or Space shows the tab. Use it when showing a panel is slow (a fetch, a heavy chart)."
                props={`<Tabs activation="manual">`}
            >
                <Tabs activation="manual">
                    <Parts />
                </Tabs>
            </Demo>

            <Demo
                title="3. Vertical"
                description="Up and Down instead of Left and Right. aria-orientation tells screen readers."
                props={`<Tabs orientation="vertical">`}
            >
                <Tabs orientation="vertical" className="flex gap-4">
                    <Tabs.List aria-label="Settings" className="flex w-40 shrink-0 flex-col gap-1">
                        {['Profile', 'Notifications', 'Privacy'].map((label) => (
                            <Tabs.Tab
                                key={label}
                                value={label}
                                className="cursor-pointer rounded px-3 py-2 text-start text-neutral-400 hover:text-white aria-selected:bg-white/10 aria-selected:text-white focus-visible:outline-2 focus-visible:outline-white"
                            >
                                {label}
                            </Tabs.Tab>
                        ))}
                    </Tabs.List>
                    {['Profile', 'Notifications', 'Privacy'].map((label) => (
                        <Tabs.Panel key={label} value={label} className="flex-1 rounded bg-white/10 p-4 text-neutral-300 focus-visible:outline-2 focus-visible:outline-white">
                            <p>{label} settings go here.</p>
                        </Tabs.Panel>
                    ))}
                </Tabs>
            </Demo>

            <Demo
                title="4. Controlled"
                description="value and onValueChange put the chosen tab in your state, so other parts of the page can read or change it."
                props={`<Tabs value={value} onValueChange={setValue}>`}
            >
                <ControlledDemo />
            </Demo>
        </div>
    )
}
