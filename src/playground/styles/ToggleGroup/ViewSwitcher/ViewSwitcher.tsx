import { useState } from 'react'
import { ToggleGroup } from '../../../../components/ToggleGroup'
import { ring } from '../../types'

function Icon({ d }: { d: string }) {
    return (
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
            <path d={d} />
        </svg>
    )
}

export function ViewSwitcher() {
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
