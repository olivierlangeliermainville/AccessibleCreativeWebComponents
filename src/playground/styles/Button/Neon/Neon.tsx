import { useState } from 'react'
import { Button } from '../../../../components/Button'

export function Neon() {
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
