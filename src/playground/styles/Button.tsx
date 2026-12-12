import { useState } from 'react'
import { Button, ToggleButton } from '../../components/Button'
import { ring, type StyleDef } from './types'

function Neon() {
    const [loading, setLoading] = useState(false)
    const neon =
        'inline-flex cursor-pointer items-center gap-2 rounded-lg border border-fuchsia-400/70 px-5 py-2.5 font-medium text-fuchsia-100 ' +
        'shadow-[0_0_0_0_var(--color-fuchsia-500)] transition-[box-shadow,background-color] duration-300 ' +
        'hover:bg-fuchsia-500/10 hover:shadow-[0_0_24px_2px_var(--color-fuchsia-500)] ' +
        'focus-visible:shadow-[0_0_24px_2px_var(--color-fuchsia-500)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fuchsia-200 ' +
        'data-[loading]:cursor-progress motion-safe:data-[loading]:animate-pulse ' +
        'aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:shadow-none'
    return (
        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-neutral-950 p-8">
            <Button className={neon}>Launch</Button>
            <Button
                className={neon}
                loading={loading}
                loadingLabel="Syncing…"
                onClick={() => {
                    setLoading(true)
                    setTimeout(() => setLoading(false), 2000)
                }}
            >
                Sync
            </Button>
            <Button className={neon} disabled focusableWhenDisabled>
                Offline
            </Button>
        </div>
    )
}

function Press() {
    const press =
        'cursor-pointer rounded-xl px-6 py-3 font-semibold transition-[translate,box-shadow] duration-100 ' +
        'active:translate-y-1.5 active:shadow-none ' +
        `motion-reduce:transition-none ${ring}`
    return (
        <div className="flex flex-wrap items-center gap-6 pb-2">
            <Button className={`${press} bg-amber-400 text-black shadow-[0_6px_0_var(--color-amber-700)]`}>Play</Button>
            <Button className={`${press} bg-sky-500 text-black shadow-[0_6px_0_var(--color-sky-800)]`}>Continue</Button>
            <ToggleButton
                className={`${press} bg-neutral-200 text-black shadow-[0_6px_0_var(--color-neutral-500)] aria-pressed:translate-y-1 aria-pressed:bg-emerald-400 aria-pressed:shadow-[0_2px_0_var(--color-emerald-700)]`}
            >
                {/* The label stays "Ready": aria-pressed already says whether it is on */}
                {({ pressed }) => (
                    <>
                        Ready <span aria-hidden="true">{pressed ? '✓' : ''}</span>
                    </>
                )}
            </ToggleButton>
        </div>
    )
}

export const buttonStyles: StyleDef[] = [
    {
        slug: 'neon',
        name: 'Neon glow',
        kind: 'look',
        summary: 'An outlined button that glows on hover and focus, and pulses while it is loading.',
        technique: [
            'The glow is a box-shadow that transitions from zero spread, so it adds no layout shift.',
            'data-loading and aria-disabled come from Button: style the states without tracking them yourself.',
            'Focus gets the same glow as hover plus an offset outline, so keyboard users see it.',
        ],
        Demo: Neon,
    },
    {
        slug: 'press-3d',
        name: 'Pressable 3D',
        kind: 'motion',
        summary: 'A chunky button with a solid edge that sinks when you press it. The toggle stays half pressed while on.',
        technique: [
            'The edge is a hard box-shadow; active: moves the button down by the same height and removes it.',
            'ToggleButton exposes aria-pressed, so the on state is styled from it.',
            'The movement is 100 ms and turns off with motion-reduce.',
        ],
        Demo: Press,
    },
]
