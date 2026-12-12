import { useState, type ReactNode } from 'react'
import { Menu, Menubar } from '.'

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

const subContent =
    'absolute top-0 left-full z-20 ms-1 min-w-44 rounded-lg border border-white/10 bg-neutral-900 p-1 shadow-xl focus:outline-none rtl:right-full rtl:left-auto'

function NestedDemo() {
    const [sort, setSort] = useState('name')
    const [last, setLast] = useState('nothing yet')
    return (
        <>
            <Menu className="group relative">
                <Menu.Trigger className={trigger}>
                    File options <Caret />
                </Menu.Trigger>
                <Menu.Content className={content}>
                    <Menu.Item className={itemClass} onSelect={() => setLast('Rename')}>
                        Rename
                    </Menu.Item>
                    <Menu.Sub className="relative">
                        <Menu.SubTrigger className={`${itemClass} data-[open]:bg-white/10`}>
                            Share <span aria-hidden="true">▸</span>
                        </Menu.SubTrigger>
                        <Menu.Content className={subContent}>
                            <Menu.Item className={itemClass} onSelect={() => setLast('Email')}>
                                Email
                            </Menu.Item>
                            <Menu.Item className={itemClass} onSelect={() => setLast('Copy link')}>
                                Copy link
                            </Menu.Item>
                        </Menu.Content>
                    </Menu.Sub>
                    <Menu.Separator className={separator} />
                    <div id="sort-heading" className="px-3 pt-1 text-xs text-neutral-500">
                        Sort by
                    </div>
                    <Menu.RadioGroup aria-labelledby="sort-heading" value={sort} onValueChange={setSort}>
                        {['name', 'date', 'size'].map((value) => (
                            <Menu.RadioItem key={value} value={value} className={itemClass}>
                                {({ checked }) => (
                                    <>
                                        <span className="capitalize">{value}</span>
                                        <span aria-hidden="true">{checked ? '●' : ''}</span>
                                    </>
                                )}
                            </Menu.RadioItem>
                        ))}
                    </Menu.RadioGroup>
                </Menu.Content>
            </Menu>
            <p className="text-neutral-400">
                Sorted by {sort}. Last action: {last}
            </p>
        </>
    )
}

const barItem =
    'cursor-pointer rounded px-3 py-1.5 text-sm hover:bg-white/10 aria-expanded:bg-white/15 focus-visible:outline-2 focus-visible:outline-white'

function MenubarDemo() {
    const [wrap, setWrap] = useState(true)
    const [last, setLast] = useState('nothing yet')
    const item = (name: string) => (
        <Menu.Item className={itemClass} onSelect={() => setLast(name)}>
            {name}
        </Menu.Item>
    )
    return (
        <div>
            <Menubar aria-label="Editor" className="flex gap-1 rounded-lg border border-white/10 bg-neutral-900 p-1">
                <Menu className="relative">
                    <Menu.Trigger className={barItem}>File</Menu.Trigger>
                    <Menu.Content className={content}>
                        {item('New')}
                        {item('Open…')}
                        <Menu.Sub className="relative">
                            <Menu.SubTrigger className={`${itemClass} data-[open]:bg-white/10`}>
                                Open recent <span aria-hidden="true">▸</span>
                            </Menu.SubTrigger>
                            <Menu.Content className={subContent}>
                                {item('notes.md')}
                                {item('todo.txt')}
                            </Menu.Content>
                        </Menu.Sub>
                        <Menu.Separator className={separator} />
                        {item('Save')}
                    </Menu.Content>
                </Menu>
                <Menu className="relative">
                    <Menu.Trigger className={barItem}>Edit</Menu.Trigger>
                    <Menu.Content className={content}>
                        {item('Undo')}
                        {item('Redo')}
                        <Menu.Item className={itemClass} disabled>
                            Paste
                        </Menu.Item>
                    </Menu.Content>
                </Menu>
                <Menu className="relative">
                    <Menu.Trigger className={barItem}>View</Menu.Trigger>
                    <Menu.Content className={content}>
                        <Menu.CheckboxItem className={itemClass} checked={wrap} onCheckedChange={setWrap}>
                            {({ checked }) => (
                                <>
                                    Word wrap <span aria-hidden="true">{checked ? '✓' : ''}</span>
                                </>
                            )}
                        </Menu.CheckboxItem>
                        {item('Zoom in')}
                    </Menu.Content>
                </Menu>
            </Menubar>
            <p className="mt-3 text-neutral-400">Last action: {last}</p>
        </div>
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
            <Demo
                title="3. Submenus and radio items"
                description="Right Arrow (or Enter, Space, a click, or pointing) opens the submenu; Left Arrow or Escape comes back. Choosing in the submenu closes everything. Radio items are one choice in a named group."
                props={`<Menu.Sub>
  <Menu.SubTrigger>Share</Menu.SubTrigger>
  <Menu.Content>…</Menu.Content>
</Menu.Sub>
<Menu.RadioGroup value={sort} onValueChange={setSort}>
  <Menu.RadioItem value="name">Name</Menu.RadioItem>
</Menu.RadioGroup>`}
            >
                <NestedDemo />
            </Demo>

            <Demo
                title="4. Menubar"
                description="One tab stop for the bar. Left and Right move along it; Down opens a menu. With a menu open, Left and Right open the next one, and pointing at another item switches."
                props={`<Menubar aria-label="Editor">
  <Menu><Menu.Trigger>File</Menu.Trigger><Menu.Content>…</Menu.Content></Menu>
  <Menu><Menu.Trigger>Edit</Menu.Trigger><Menu.Content>…</Menu.Content></Menu>
</Menubar>`}
            >
                <MenubarDemo />
            </Demo>
        </div>
    )
}
