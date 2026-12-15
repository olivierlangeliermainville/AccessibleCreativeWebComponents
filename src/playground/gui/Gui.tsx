// A small control panel that floats over a demo: sliders, switches, buttons and live numbers.
// Built from the library's own Disclosure, Slider, Switch and Button, so it is keyboard and
// screen reader friendly out of the box. Put <GuiPanel> inside an element with `position: relative`.

import { useId, useState, type ReactNode } from 'react'
import { Button } from '../../components/Button'
import { Disclosure } from '../../components/Disclosure'
import { Slider } from '../../components/Slider'
import { Switch } from '../../components/Switch'
import { ring } from '../styles/types'

type Corner = 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'

const corners: Record<Corner, string> = {
    'top-start': 'top-3 start-3',
    'top-end': 'top-3 end-3',
    'bottom-start': 'bottom-3 start-3',
    'bottom-end': 'bottom-3 end-3',
}

/** The floating panel. Its title is the button that opens and closes it. */
export function GuiPanel({
    title = 'Controls',
    corner = 'top-end',
    defaultOpen = false,
    children,
}: {
    title?: string
    corner?: Corner
    defaultOpen?: boolean
    children: ReactNode
}) {
    return (
        <Disclosure
            defaultOpen={defaultOpen}
            className={`group/gui absolute z-10 flex max-h-[calc(100%-1.5rem)] w-64 max-w-[calc(100%-1.5rem)] flex-col border border-white/10 bg-black/70 text-xs text-neutral-300 backdrop-blur-md ${corners[corner]}`}
        >
            <Disclosure.Trigger className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-start text-white hover:bg-white/5 ${ring}`}>
                {title}
                <span aria-hidden="true" className="text-neutral-500 transition-transform group-data-[open]/gui:rotate-90">
                    ▶
                </span>
            </Disclosure.Trigger>
            {/* Scrolls on its own, so a long panel never grows past the demo */}
            <Disclosure.Panel className="min-h-0 space-y-4 overflow-y-auto border-t border-white/10 px-3 py-3">
                {children}
            </Disclosure.Panel>
        </Disclosure>
    )
}

/** A titled group of controls. */
export function GuiFolder({ title, children }: { title: string; children: ReactNode }) {
    return (
        <fieldset className="space-y-3">
            <legend className="mb-2 text-[11px] tracking-wide text-neutral-500 uppercase">{title}</legend>
            {children}
        </fieldset>
    )
}

const track = 'block h-5 w-full cursor-pointer bg-white/15 bg-clip-content py-[9px] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'
const range = 'inset-y-[9px] bg-emerald-400'
const thumb = `top-1/2 block size-3.5 -translate-y-1/2 rounded-full bg-white shadow ${ring}`

/**
 * A number on a slider. `onChange` runs while dragging; `onCommit` once the drag or key press is
 * done, for changes that are slow to apply.
 */
export function GuiSlider({
    label,
    value,
    min,
    max,
    step = 1,
    format = String,
    onChange,
    onCommit,
    disabled,
}: {
    label: string
    value: number
    min: number
    max: number
    step?: number
    format?: (value: number) => string
    onChange?: (value: number) => void
    onCommit?: (value: number) => void
    disabled?: boolean
}) {
    // Kept here too, so a slider with only onCommit still moves while dragging
    const [shown, setShown] = useState(value)
    const [lastValue, setLastValue] = useState(value)
    if (value !== lastValue) {
        setLastValue(value)
        setShown(value)
    }

    return (
        <Slider
            value={[shown]}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            getValueText={(v) => format(v)}
            onValueChange={([v]) => {
                setShown(v)
                onChange?.(v)
            }}
            onValueCommit={([v]) => onCommit?.(v)}
        >
            <div className="flex justify-between gap-2">
                <Slider.Label>{label}</Slider.Label>
                <span aria-hidden="true" className="text-neutral-400 tabular-nums">
                    {format(shown)}
                </span>
            </div>
            <Slider.Track className={track}>
                <Slider.Range className={range} />
                <Slider.Thumb className={thumb} />
            </Slider.Track>
        </Slider>
    )
}

/** An on/off setting that applies at once. */
export function GuiToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
    const id = useId()
    return (
        <div className="flex items-center justify-between gap-2">
            <label htmlFor={id}>{label}</label>
            <Switch
                id={id}
                checked={checked}
                onCheckedChange={onChange}
                className={`inline-flex h-4 w-7 shrink-0 cursor-pointer items-center rounded-full bg-white/15 transition-colors data-[checked]:bg-emerald-500 ${ring}`}
            >
                <Switch.Thumb className="ms-0.5 size-3 rounded-full bg-white transition-transform data-[checked]:translate-x-3 rtl:data-[checked]:-translate-x-3" />
            </Switch>
        </div>
    )
}

/** An action, like "Drop again". */
export function GuiButton({ children, onClick, loading }: { children: ReactNode; onClick: () => void; loading?: boolean }) {
    return (
        <Button
            onClick={onClick}
            loading={loading}
            className={`w-full cursor-pointer bg-white/10 px-2 py-1.5 text-white hover:bg-white/20 data-[loading]:cursor-progress data-[loading]:opacity-60 ${ring}`}
        >
            {children}
        </Button>
    )
}

export type GuiReadout = { label: string; value: ReactNode }

/**
 * Numbers to watch, as a list of names and values. Not announced as they change: they can change
 * every frame. A screen reader user reads them when they want, like any other text.
 */
export function GuiReadouts({ items }: { items: GuiReadout[] }) {
    return (
        <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1">
            {items.map(({ label, value }) => (
                <div key={label} className="contents">
                    <dt className="text-neutral-500">{label}</dt>
                    <dd className="text-end text-neutral-200 tabular-nums">{value}</dd>
                </div>
            ))}
        </dl>
    )
}
