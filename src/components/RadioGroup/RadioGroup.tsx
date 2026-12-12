"use client"
import { createContext, forwardRef, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { itemAttributes, warnIfUnnamed } from './shared'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type RadioGroupContextValue = {
    name: string
    value: string | null
    select: (value: string) => void
    disabled: boolean
    required: boolean
    labelId: string
    setHasLabel: (has: boolean) => void
}

const RadioGroupContext = createContext<RadioGroupContextValue | null>(null)

function useRadioGroup(part: string) {
    const context = useContext(RadioGroupContext)
    if (!context) throw new Error(`RadioGroup.${part} must be used inside <RadioGroup>`)
    return context
}

export type RadioGroupProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange'> & {
    // Controlled; null when nothing is chosen yet
    value?: string | null
    // Uncontrolled starting value
    defaultValue?: string | null
    onValueChange?: (value: string) => void
    // Shared by every radio; generated when left out. Give one to submit it with a form
    name?: string
    disabled?: boolean
    // The form can't be sent until one is chosen
    required?: boolean
}

// One choice out of a few, all visible (shipping speed, plan, size). Native radios do the
// keyboard: Tab reaches the chosen one (or the first), arrows move and choose, skipping disabled.
export default function RadioGroup({
    value,
    defaultValue = null,
    onValueChange,
    name,
    disabled = false,
    required = false,
    children,
    ...props
}: RadioGroupProps) {
    const [ownValue, setOwnValue] = useState<string | null>(defaultValue)
    const isControlled = value !== undefined
    const current = isControlled ? value : ownValue
    const [hasLabel, setHasLabel] = useState(false)
    const generatedName = useId()
    const labelId = useId()
    const groupRef = useRef<HTMLDivElement | null>(null)

    useEffect(() => warnIfUnnamed(groupRef.current, labelId), [labelId])

    const select = (next: string) => {
        if (!isControlled) setOwnValue(next)
        onValueChange?.(next)
    }

    return (
        <RadioGroupContext.Provider value={{ name: name ?? generatedName, value: current, select, disabled, required, labelId, setHasLabel }}>
            <div
                aria-labelledby={hasLabel && !props['aria-label'] ? labelId : undefined}
                {...props}
                ref={groupRef}
                role="radiogroup"
                aria-disabled={disabled || undefined}
                aria-required={required || undefined}
                data-disabled={disabled ? '' : undefined}
            >
                {children}
            </div>
        </RadioGroupContext.Provider>
    )
}

// Names the group: the question the options answer
export function RadioGroupLabel({ children, ...props }: React.ComponentPropsWithoutRef<'span'>) {
    const { labelId, setHasLabel } = useRadioGroup('Label')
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

export type RadioGroupItemProps = Omit<React.ComponentPropsWithoutRef<'input'>, 'type' | 'name' | 'value' | 'checked' | 'defaultChecked'> & {
    value: string
}

// A native <input type="radio">. Wrap it in a <label> with its text. Style it with appearance-none
// and data-state, or hide it visually and style a sibling (peer-data-[state=checked]).
export const RadioGroupItem = forwardRef<HTMLInputElement, RadioGroupItemProps>(function RadioGroupItem(
    { value, disabled = false, onChange, ...props },
    ref,
) {
    const group = useRadioGroup('Item')
    const checked = group.value === value
    const isDisabled = group.disabled || disabled

    return (
        <input
            {...props}
            ref={ref}
            type="radio"
            name={group.name}
            value={value}
            checked={checked}
            disabled={isDisabled}
            required={group.required}
            {...itemAttributes(checked, isDisabled)}
            onChange={(event) => {
                onChange?.(event)
                if (event.currentTarget.checked) group.select(value)
            }}
        />
    )
})
