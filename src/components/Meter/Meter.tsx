"use client"
import { createContext, useContext, useId, useLayoutEffect, useEffect, useState } from 'react'
import { level, percent } from './range'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type MeterContextValue = {
    percent: number
    text: string
    labelId: string
    setHasLabel: (has: boolean) => void
}

const MeterContext = createContext<MeterContextValue | null>(null)

function useMeter() {
    const context = useContext(MeterContext)
    if (!context) throw new Error('Meter parts must be used inside <Meter>')
    return context
}

export type MeterProps = React.ComponentPropsWithoutRef<'div'> & {
    value: number
    min?: number
    max?: number
    // Regions, as on the native <meter>: they set data-level for styling
    low?: number
    high?: number
    optimum?: number
    // What screen readers say instead of the bare number ("72% full", "Strong")
    valueText?: string
}

// A value within a known range: disk use, battery, password strength. Not for progress (use
// <progress>) and not editable (use a Slider). Name it with Meter.Label or aria-label.
export default function Meter({
    children,
    value,
    min = 0,
    max = 100,
    low,
    high,
    optimum,
    valueText,
    style,
    ...props
}: MeterProps) {
    const [hasLabel, setHasLabel] = useState(false)
    const labelId = useId()
    const range = { value, min, max, low, high, optimum }
    const pct = percent(range)
    const text = valueText ?? `${Math.round(pct)}%`

    return (
        <MeterContext.Provider value={{ percent: pct, text, labelId, setHasLabel }}>
            <div
                aria-labelledby={hasLabel && !props['aria-label'] ? labelId : undefined}
                {...props}
                role="meter"
                aria-valuenow={value}
                aria-valuemin={min}
                aria-valuemax={max}
                aria-valuetext={valueText}
                data-level={level(range)}
                style={{ ['--meter-percent' as string]: `${pct}%`, ...style }}
            >
                {children}
            </div>
        </MeterContext.Provider>
    )
}

// Names the meter (aria-labelledby)
export function MeterLabel({ children, ...props }: React.ComponentPropsWithoutRef<'span'>) {
    const { labelId, setHasLabel } = useMeter()

    useIsomorphicLayoutEffect(() => {
        setHasLabel(true)
        return () => setHasLabel(false)
    }, [setHasLabel])

    return (
        <span {...props} id={labelId}>
            {children}
        </span>
    )
}

// The filled part. Its width follows the value; override with your own style for vertical meters
export function MeterIndicator({ style, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    useMeter()
    return <div {...props} data-meter-indicator="" style={{ width: 'var(--meter-percent)', ...style }} />
}

// The value as text: valueText, or the percentage. Hidden from screen readers, which already get it from the meter
export function MeterValue({ children, ...props }: Omit<React.ComponentPropsWithoutRef<'span'>, 'children'> & { children?: (state: { percent: number; text: string }) => React.ReactNode }) {
    const { percent: pct, text } = useMeter()
    return (
        <span {...props} aria-hidden="true">
            {children ? children({ percent: pct, text }) : text}
        </span>
    )
}
