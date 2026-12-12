import { Button, ToggleButton } from '../../../../components/Button'
import { ring } from '../../types'

export function Press3d() {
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
