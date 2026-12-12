import { useState } from 'react'
import { ToggleGroup } from '../../components/ToggleGroup'
import { ring, type StyleDef } from './types'

const reactions = [
    { value: 'like', emoji: '👍', label: 'Like', count: 12 },
    { value: 'love', emoji: '❤️', label: 'Love', count: 4 },
    { value: 'laugh', emoji: '😂', label: 'Funny', count: 7 },
    { value: 'wow', emoji: '😮', label: 'Surprising', count: 1 },
]

function Reactions() {
    const [picked, setPicked] = useState<string[]>(['love'])
    return (
        <ToggleGroup type="multiple" aria-label="Reactions" value={picked} onValueChange={setPicked} className="flex flex-wrap gap-2">
            {reactions.map((r) => {
                const count = r.count + (picked.includes(r.value) ? 1 : 0)
                return (
                    <ToggleGroup.Item
                        key={r.value}
                        value={r.value}
                        aria-label={`${r.label}, ${count}`}
                        className={`group inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-sm tabular-nums transition-colors hover:border-white/40 data-[pressed]:border-amber-300/60 data-[pressed]:bg-amber-300/15 data-[pressed]:text-amber-100 ${ring}`}
                    >
                        {/* The emoji bounces once when its button becomes pressed */}
                        <span aria-hidden="true" className="inline-block motion-safe:group-data-[pressed]:animate-bounce-once">
                            {r.emoji}
                        </span>
                        <span aria-hidden="true">{count}</span>
                    </ToggleGroup.Item>
                )
            })}
        </ToggleGroup>
    )
}

function Icon({ d }: { d: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d={d} />
        </svg>
    )
}

function Views() {
    const [view, setView] = useState<string | null>('grid')
    const views = [
        { value: 'list', label: 'List view', d: 'M3 5h14M3 10h14M3 15h14' },
        { value: 'grid', label: 'Grid view', d: 'M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z' },
        { value: 'board', label: 'Board view', d: 'M3 3h4v14H3zM8 3h4v9H8zM13 3h4v11h-4z' },
    ]
    return (
        <div className="flex items-center gap-4">
            <ToggleGroup type="single" allowEmpty={false} aria-label="View" value={view} onValueChange={setView} className="inline-flex rounded-xl border border-white/15 p-1">
                {views.map((v) => (
                    <ToggleGroup.Item
                        key={v.value}
                        value={v.value}
                        aria-label={v.label}
                        title={v.label}
                        className={`grid size-9 cursor-pointer place-items-center rounded-lg text-neutral-400 transition-colors hover:text-white data-[pressed]:bg-white/15 data-[pressed]:text-white ${ring}`}
                    >
                        <Icon d={v.d} />
                    </ToggleGroup.Item>
                ))}
            </ToggleGroup>
            <span className="text-sm text-neutral-400">{views.find((v) => v.value === view)?.label}</span>
        </div>
    )
}

export const toggleGroupStyles: StyleDef[] = [
    {
        slug: 'reactions',
        name: 'Reactions',
        kind: 'motion',
        summary: 'Emoji reactions that tint and bounce when you add yours. Pick as many as you like.',
        technique: [
            'type="multiple" lets several be pressed at once; data-pressed styles each one.',
            'The bounce is a keyframe that only applies while pressed, so it plays once each time you press.',
            'Each button’s label includes its count, and the emoji is hidden from screen readers.',
        ],
        Demo: Reactions,
    },
    {
        slug: 'view-switcher',
        name: 'View switcher',
        kind: 'look',
        summary: 'Icon-only buttons for switching list, grid and board views.',
        technique: [
            'Icon buttons need a name: aria-label on each, plus a title for a hint on hover.',
            'allowEmpty={false} keeps one view chosen, like a radio group.',
            'Tab reaches the group once; arrow keys move between views.',
        ],
        Demo: Views,
    },
]
