import type { ReactNode } from 'react'
import { Tooltip } from '../../components/Tooltip'
import { ring, type StyleDef } from './types'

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

function FadeRise() {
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

function Arrow() {
    return (
        <div className="pt-14">
            <Tooltip className="relative inline-flex" closeDelay={200}>
                <Tooltip.Trigger className={`cursor-pointer rounded-md border border-violet-400/50 px-4 py-2 text-violet-100 hover:bg-violet-400/10 ${ring}`}>
                    Annual billing
                </Tooltip.Trigger>
                {/* pb-3 rather than a margin, so the pointer can travel onto the tip without leaving it */}
                <Tooltip.Content className="absolute bottom-full left-1/2 z-10 w-56 -translate-x-1/2 pb-3 motion-safe:animate-pop-in">
                    <span className="relative block rounded-lg bg-violet-600 px-3 py-2 text-sm text-white shadow-xl after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-8 after:border-transparent after:border-t-violet-600">
                        Pay for 12 months up front and get two of them free.
                    </span>
                </Tooltip.Content>
            </Tooltip>
        </div>
    )
}

export const tooltipStyles: StyleDef[] = [
    {
        slug: 'fade-rise',
        name: 'Fade and rise',
        kind: 'motion',
        summary: 'Small labels for icon buttons that float up as they appear.',
        technique: [
            'kind="label" makes the tooltip the button’s name, so the icons need no aria-label.',
            'The content uses the hidden attribute, so the keyframe replays each time it shows.',
            'Escape hides it without moving focus, as WCAG 1.4.13 asks.',
        ],
        Demo: FadeRise,
    },
    {
        slug: 'arrow',
        name: 'Coloured with arrow',
        kind: 'look',
        summary: 'A tinted tooltip with a pointer, for a longer description.',
        technique: [
            'The arrow is an ::after made of borders, coloured on one side only.',
            'The gap between button and tip is padding, not margin, so moving onto the tip does not close it.',
            'closeDelay gives the pointer a moment to get there.',
        ],
        Demo: Arrow,
    },
]
