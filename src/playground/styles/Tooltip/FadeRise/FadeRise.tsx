import type { ReactNode } from 'react'
import { Tooltip } from '../../../../components/Tooltip'
import { ring } from '../../types'

const iconButton = `grid size-10 cursor-pointer place-items-center rounded-lg bg-white/10 hover:bg-white/20 ${ring}`

function Rise({ tip, children }: { tip: string; children: ReactNode }) {
    return (
        <Tooltip kind="label" className="relative inline-flex">
            <Tooltip.Trigger className={iconButton}>{children}</Tooltip.Trigger>
            <Tooltip.Content className="absolute bottom-full left-1/2 z-10 -translate-x-1/2 pb-2 whitespace-nowrap motion-safe:animate-fade-up">
                <span className="block rounded-md bg-neutral-100 px-2 py-1 text-xs font-medium text-neutral-900 shadow-lg">{tip}</span>
            </Tooltip.Content>
        </Tooltip>
    )
}

export function FadeRise() {
    return (
        <div className="flex gap-2 pt-10">
            <Rise tip="Undo">
                <span aria-hidden="true">↶</span>
            </Rise>
            <Rise tip="Redo">
                <span aria-hidden="true">↷</span>
            </Rise>
            <Rise tip="Print">
                <span aria-hidden="true">⎙</span>
            </Rise>
        </div>
    )
}
