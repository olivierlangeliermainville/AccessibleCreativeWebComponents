import { useState } from 'react'
import { Combobox } from '../../components/Combobox'
import type { StyleDef } from './types'

const commands = [
    { value: 'New file', hint: '⌘N' },
    { value: 'Open recent', hint: '⌘R' },
    { value: 'Rename symbol', hint: 'F2' },
    { value: 'Format document', hint: '⇧⌥F' },
    { value: 'Toggle sidebar', hint: '⌘B' },
    { value: 'Toggle dark theme', hint: '' },
    { value: 'Share link', hint: '' },
]

function Palette() {
    const [ran, setRan] = useState<string | null>(null)
    return (
        <div className="max-w-md">
            <Combobox
                value={null}
                onValueChange={(value) => setRan(value)}
                className="overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-2xl"
            >
                <Combobox.Label className="sr-only">Command</Combobox.Label>
                <div className="flex items-center gap-3 border-b border-white/10 px-4">
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="9" cy="9" r="6" />
                        <path d="m14 14 4 4" />
                    </svg>
                    <Combobox.Input placeholder="Type a command…" className="w-full bg-transparent py-4 text-lg outline-none placeholder:text-neutral-500" />
                    <kbd className="rounded border border-white/15 px-1.5 text-xs text-neutral-500">esc</kbd>
                </div>
                {/* Not absolutely placed: the palette grows to fit its list */}
                <Combobox.Listbox className="max-h-64 overflow-y-auto p-2">
                    {commands.map((command) => (
                        <Combobox.Option
                            key={command.value}
                            value={command.value}
                            className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-neutral-300 data-[highlighted]:bg-violet-500 data-[highlighted]:text-white"
                        >
                            {command.value}
                            {command.hint && <kbd className="text-xs opacity-60">{command.hint}</kbd>}
                        </Combobox.Option>
                    ))}
                </Combobox.Listbox>
                <Combobox.Empty className="px-4 py-6 text-center text-sm text-neutral-500">No command matches.</Combobox.Empty>
            </Combobox>
            <p role="status" className="mt-3 text-sm text-neutral-400">
                {ran ? `Ran “${ran}”.` : ''}
            </p>
        </div>
    )
}

const fruits = ['Apple', 'Apricot', 'Banana', 'Blackberry', 'Cherry', 'Clementine', 'Fig', 'Grape', 'Kiwi', 'Lemon', 'Mango', 'Peach', 'Pear', 'Plum']

function PopIn() {
    return (
        <Combobox className="relative max-w-xs">
            <Combobox.Label className="block text-sm">Favourite fruit</Combobox.Label>
            <Combobox.Input className="peer mt-1 w-full rounded-full border border-white/20 bg-transparent px-4 py-2 transition-[border-color,box-shadow] focus:border-amber-300 focus:shadow-[0_0_0_4px_rgb(252_211_77/0.2)] focus:outline-none" />
            <Combobox.Listbox className="absolute z-10 mt-2 max-h-56 w-full origin-top overflow-y-auto rounded-2xl border border-white/10 bg-neutral-900 p-1.5 shadow-xl motion-safe:animate-pop-in">
                {fruits.map((fruit) => (
                    <Combobox.Option
                        key={fruit}
                        value={fruit}
                        className="cursor-pointer rounded-xl px-3 py-1.5 transition-[background-color,padding] duration-150 data-[highlighted]:bg-amber-300 data-[highlighted]:ps-5 data-[highlighted]:text-black aria-selected:font-semibold"
                    >
                        {fruit}
                    </Combobox.Option>
                ))}
            </Combobox.Listbox>
        </Combobox>
    )
}

export const comboboxStyles: StyleDef[] = [
    {
        slug: 'command-palette',
        name: 'Command palette',
        kind: 'look',
        summary: 'A large search field with its list built in, like an editor’s command menu. Pick a command to run it.',
        technique: [
            'value={null} keeps the field empty after each pick, which suits actions rather than choices.',
            'The label is visually hidden with sr-only, but still names the field.',
            'A status line says which command ran, for people who can’t see the change.',
        ],
        Demo: Palette,
    },
    {
        slug: 'pop-in',
        name: 'Pop-in list',
        kind: 'motion',
        summary: 'The list springs open from the field, and the highlighted option slides in a little.',
        technique: [
            'The listbox is hidden with the hidden attribute when closed, so a keyframe replays each time it opens.',
            'The highlight follows data-highlighted, which tracks both the keyboard and the pointer.',
            'The chosen option is styled from aria-selected.',
        ],
        Demo: PopIn,
    },
]
