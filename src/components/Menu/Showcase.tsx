import { useState, type ReactNode } from 'react'
import { Menu } from '.'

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
    'inline-flex cursor-pointer items-center gap-2 rounded-md bg-white/10 px-4 py-2 hover:bg-white/20 aria-expanded:bg-white/20 ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const content =
    'absolute top-full left-0 z-10 mt-2 min-w-48 rounded-lg border border-white/10 bg-neutral-900 p-1 shadow-xl focus:outline-none'
// Focus follows the pointer, so one style covers hover and keyboard
const itemClass =
    'flex cursor-pointer items-center justify-between gap-6 rounded px-3 py-1.5 text-sm outline-none focus:bg-white/10 ' +
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-40'
const separator = 'my-1 h-px bg-white/10'

function Caret() {
    return (
        <span aria-hidden="true" className="text-xs transition-transform group-data-[open]:rotate-180">
            ▼
        </span>
    )
}

function ActionsDemo() {
    const [last, setLast] = useState('nothing yet')
    const choose = (name: string) => () => setLast(name)
    return (
        <>
            <Menu className="group relative">
                <Menu.Trigger className={trigger}>
                    Actions <Caret />
                </Menu.Trigger>
                <Menu.Content className={content}>
                    <Menu.Item className={itemClass} onSelect={choose('Edit')} textValue="Edit">
                        Edit <kbd className="text-neutral-500">⌘E</kbd>
                    </Menu.Item>
                    <Menu.Item className={itemClass} onSelect={choose('Duplicate')} textValue="Duplicate">
                        Duplicate <kbd className="text-neutral-500">⌘D</kbd>
                    </Menu.Item>
                    <Menu.Item className={itemClass} disabled onSelect={choose('Archive')}>
                        Archive
                    </Menu.Item>
                    <Menu.Separator className={separator} />
                    <Menu.Item className={itemClass} onSelect={choose('Download')}>
                        Download
                    </Menu.Item>
                    <Menu.Item className={`${itemClass} text-red-400`} onSelect={choose('Delete')}>
                        Delete
                    </Menu.Item>
                    <Menu.Separator className={separator} />
                    <Menu.Item className={itemClass} href="#/menu">
                        Help (a link)
                    </Menu.Item>
                </Menu.Content>
            </Menu>
            <p className="self-center text-neutral-400">Last action: {last}</p>
        </>
    )
}

function ViewDemo() {
    const [grid, setGrid] = useState(true)
    const [wrap, setWrap] = useState(false)
    return (
        <>
            <Menu className="group relative">
                <Menu.Trigger className={trigger}>
                    View <Caret />
                </Menu.Trigger>
                <Menu.Content className={content}>
                    {[
                        { label: 'Show grid', checked: grid, set: setGrid },
                        { label: 'Word wrap', checked: wrap, set: setWrap },
                    ].map(({ label, checked, set }) => (
                        <Menu.CheckboxItem
                            key={label}
                            className={itemClass}
                            checked={checked}
                            onCheckedChange={set}
                            // Keep the menu open to flip several options in a row
                            onSelect={(e) => e.preventDefault()}
                        >
                            {({ checked: on }) => (
                                <>
                                    {label}
                                    <span aria-hidden="true">{on ? '✓' : ''}</span>
                                </>
                            )}
                        </Menu.CheckboxItem>
                    ))}
                </Menu.Content>
            </Menu>
            <p className="self-center text-neutral-400">
                Grid {grid ? 'on' : 'off'}, wrap {wrap ? 'on' : 'off'}
            </p>
        </>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Menu showcase</h1>
                <p className="mt-2 text-neutral-400">
                    A menu button. Arrow Down or Up on the trigger opens it; in the menu, arrows move, letters jump (type
                    “d” twice, or “dow”), Enter chooses, Escape and Tab close, and so does a click anywhere else.
                </p>
            </header>

            <Demo
                title="1. Actions"
                description="Disabled items stay reachable with the arrows, so users can find them. textValue keeps typeahead working next to the shortcut hints. Choosing returns focus to the trigger."
                props={`<Menu.Item onSelect={…} textValue="Edit">Edit <kbd>⌘E</kbd></Menu.Item>`}
            >
                <ActionsDemo />
            </Demo>

            <Demo
                title="2. Checkbox items"
                description="role=menuitemcheckbox with aria-checked. preventDefault in onSelect keeps the menu open, to flip several in a row."
                props={`<Menu.CheckboxItem checked={grid} onCheckedChange={setGrid} onSelect={(e) => e.preventDefault()}>`}
            >
                <ViewDemo />
            </Demo>
        </div>
    )
}
