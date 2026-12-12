import { useState } from 'react'
import { ToggleGroup } from '../../../../components/ToggleGroup'
import { ring } from '../../types'

const reactions = [
    { value: 'like', emoji: '👍', label: 'Like', count: 12 },
    { value: 'love', emoji: '❤️', label: 'Love', count: 4 },
    { value: 'laugh', emoji: '😂', label: 'Funny', count: 7 },
    { value: 'wow', emoji: '😮', label: 'Surprising', count: 1 },
]

export function Reactions() {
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
