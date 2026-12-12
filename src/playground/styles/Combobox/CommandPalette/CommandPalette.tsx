import { useState } from 'react'
import { Combobox } from '../../../../components/Combobox'

const commands = [
    { value: 'New file', hint: '⌘N' },
    { value: 'Open recent', hint: '⌘R' },
    { value: 'Rename symbol', hint: 'F2' },
    { value: 'Format document', hint: '⇧⌥F' },
    { value: 'Toggle sidebar', hint: '⌘B' },
    { value: 'Toggle dark theme', hint: '' },
    { value: 'Share link', hint: '' },
]

export function CommandPalette() {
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
