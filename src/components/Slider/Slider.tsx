"use client"
import { createContext, forwardRef, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import {
    closestThumb,
    isRtl,
    keyValue,
    percentOf,
    pointerValue,
    rangeStyle,
    setThumb,
    snap,
    thumbBounds,
    thumbStyle,
    warnIfUnnamed,
    type Orientation,
    type SliderConfig,
} from './logic'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type SliderContextValue = {
    values: number[]
    config: SliderConfig
    orientation: Orientation
    disabled: boolean
    rtl: boolean
    labelId: string
    hasLabel: boolean
    setHasLabel: (has: boolean) => void
    trackRef: React.RefObject<HTMLDivElement | null>
    getValueText?: (value: number, index: number) => string
    move: (index: number, value: number) => boolean
    commit: () => void
}

const SliderContext = createContext<SliderContextValue | null>(null)

function useSlider(part: string) {
    const context = useContext(SliderContext)
    if (!context) throw new Error(`Slider.${part} must be used inside <Slider>`)
    return context
}

export type SliderProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange' | 'dir'> & {
    // One number per thumb, in order: [50] or [20, 80]
    value?: number[]
    defaultValue?: number[]
    // While moving
    onValueChange?: (values: number[]) => void
    // Once a key press or drag is done: the moment to save or fetch
    onValueCommit?: (values: number[]) => void
    min?: number
    max?: number
    step?: number
    // PageUp / PageDown; a tenth of the range by default
    largeStep?: number
    // Thumbs keep at least this many steps apart
    minStepsBetweenThumbs?: number
    orientation?: Orientation
    disabled?: boolean
    // Submitted with a form: one hidden input per thumb, all with this name
    name?: string
    // What screen readers say for a value ("$20", "Medium"); the number by default
    getValueText?: (value: number, index: number) => string
}

// One or more values on a range (volume, a price range). Each thumb is role="slider": arrows step,
// PageUp/PageDown take big steps, Home/End jump to the ends. Thumbs can't cross.
export default function Slider({
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    largeStep,
    minStepsBetweenThumbs = 0,
    orientation = 'horizontal',
    disabled = false,
    name,
    getValueText,
    children,
    onPointerDown,
    ...props
}: SliderProps) {
    const config: SliderConfig = {
        min,
        max,
        step,
        largeStep: largeStep ?? Math.max(step, snap((max - min) / 10, { min: 0, max: max - min, step })),
        minStepsBetweenThumbs,
    }
    const [ownValues, setOwnValues] = useState(() => (defaultValue ?? [min]).map((v) => snap(v, config)))
    const isControlled = value !== undefined
    const values = isControlled ? value : ownValues

    const [rtl, setRtl] = useState(false)
    const [hasLabel, setHasLabel] = useState(false)
    const [dragging, setDragging] = useState(false)
    const labelId = useId()
    const rootRef = useRef<HTMLDivElement | null>(null)
    const trackRef = useRef<HTMLDivElement | null>(null)
    // Pointer moves come faster than renders: keep the newest values here
    const latest = useRef(values)
    const activeThumb = useRef(0)

    useIsomorphicLayoutEffect(() => {
        latest.current = values
    })
    useIsomorphicLayoutEffect(() => setRtl(isRtl(rootRef.current)), [])
    useEffect(() => warnIfUnnamed(rootRef.current, labelId), [labelId])

    const move = (index: number, next: number) => {
        const updated = setThumb(latest.current, index, next, config)
        if (updated === latest.current) return false
        latest.current = updated
        if (!isControlled) setOwnValues(updated)
        onValueChange?.(updated)
        return true
    }
    const commit = () => onValueCommit?.(latest.current)

    const thumbAt = (index: number) => rootRef.current?.querySelectorAll<HTMLElement>('[role="slider"]')[index]

    const valueAt = (event: React.PointerEvent) => {
        const rect = (trackRef.current ?? rootRef.current)!.getBoundingClientRect()
        return pointerValue({ x: event.clientX, y: event.clientY }, rect, config, rtl, orientation)
    }

    const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
        onPointerDown?.(event)
        if (event.defaultPrevented || disabled || event.button !== 0) return
        const target = (event.target as HTMLElement).closest<HTMLElement>('[role="slider"]')
        // Presses on the label or anything else around the track don't move a thumb
        if (!target && trackRef.current && !trackRef.current.contains(event.target as Node)) return
        const thumbs = Array.from(rootRef.current?.querySelectorAll<HTMLElement>('[role="slider"]') ?? [])
        const pointed = valueAt(event)
        activeThumb.current = target && thumbs.includes(target) ? thumbs.indexOf(target) : closestThumb(latest.current, pointed)
        // Keep focus on the thumb being moved, not wherever the press landed
        event.preventDefault()
        thumbAt(activeThumb.current)?.focus()
        if (!target) move(activeThumb.current, pointed)
        event.currentTarget.setPointerCapture?.(event.pointerId)
        setDragging(true)
    }

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (dragging) move(activeThumb.current, valueAt(event))
    }

    const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
        if (!dragging) return
        setDragging(false)
        event.currentTarget.releasePointerCapture?.(event.pointerId)
        commit()
        // A controlled parent that ignored the moves won't re-render: start again from its values
        latest.current = values
    }

    const multiple = values.length > 1

    return (
        <SliderContext.Provider
            value={{ values, config, orientation, disabled, rtl, labelId, hasLabel, setHasLabel, trackRef, getValueText, move, commit }}
        >
            <div
                role={multiple ? 'group' : undefined}
                aria-labelledby={multiple && hasLabel && !props['aria-label'] ? labelId : undefined}
                {...props}
                ref={rootRef}
                data-orientation={orientation}
                data-disabled={disabled ? '' : undefined}
                data-dragging={dragging ? '' : undefined}
                style={{ touchAction: 'none', ...props.style }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
            >
                {children}
                {name !== undefined && values.map((v, i) => <input key={i} type="hidden" name={name} value={v} disabled={disabled} />)}
            </div>
        </SliderContext.Provider>
    )
}

// Names the slider (one thumb) or the group of thumbs (several)
export function SliderLabel({ children, ...props }: React.ComponentPropsWithoutRef<'span'>) {
    const { labelId, setHasLabel } = useSlider('Label')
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

// The bar. Pointer positions are measured on it; put Range and the thumbs inside
export function SliderTrack({ style, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const { trackRef, orientation, disabled } = useSlider('Track')
    return (
        <div
            {...props}
            ref={trackRef}
            data-orientation={orientation}
            data-disabled={disabled ? '' : undefined}
            style={{ position: 'relative', ...style }}
        />
    )
}

// The filled part: from the start to the thumb, or between the first and last thumbs
export function SliderRange({ style, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const { values, config, rtl, orientation, disabled } = useSlider('Range')
    return (
        <div
            {...props}
            data-orientation={orientation}
            data-disabled={disabled ? '' : undefined}
            style={{ ...rangeStyle(values, config, rtl, orientation), ...style }}
        />
    )
}

export type SliderThumbProps = React.ComponentPropsWithoutRef<'span'> & {
    // Which value this thumb moves; 0 for a single thumb
    index?: number
}

export const SliderThumb = forwardRef<HTMLSpanElement, SliderThumbProps>(function SliderThumb(
    { index = 0, style, onKeyDown, ...props },
    ref,
) {
    const { values, config, rtl, orientation, disabled, labelId, hasLabel, getValueText, move, commit } = useSlider('Thumb')
    const value = values[index] ?? config.min
    const bounds = thumbBounds(values, index, config)
    const single = values.length === 1

    const handleKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || disabled) return
        const next = keyValue(event.key, value, config, bounds, rtl, orientation)
        if (next === null) return
        event.preventDefault()
        if (move(index, next)) commit()
    }

    return (
        <span
            aria-labelledby={single && hasLabel && !props['aria-label'] ? labelId : undefined}
            {...props}
            ref={ref}
            role="slider"
            tabIndex={disabled ? undefined : 0}
            aria-valuenow={value}
            aria-valuemin={bounds.min}
            aria-valuemax={bounds.max}
            aria-valuetext={getValueText?.(value, index)}
            aria-orientation={orientation}
            aria-disabled={disabled || undefined}
            data-orientation={orientation}
            data-disabled={disabled ? '' : undefined}
            style={{ ...thumbStyle(percentOf(value, config), rtl, orientation), ...style }}
            onKeyDown={handleKeyDown}
        />
    )
})
