"use client"
import { createContext, forwardRef, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { stateAttributes, warnIfUnnamed } from './shared'

const SwitchContext = createContext<{ checked: boolean; disabled: boolean } | null>(null)

export type SwitchProps = Omit<React.ComponentPropsWithoutRef<'button'>, 'value' | 'onChange'> & {
    // Controlled
    checked?: boolean
    // Uncontrolled starting value
    defaultChecked?: boolean
    onCheckedChange?: (checked: boolean) => void
    // In a form: submitted as name=value while on, left out while off (like a checkbox)
    name?: string
    value?: string
}

// An on/off setting that applies at once (Wi-Fi, dark mode). For a choice that is only applied
// when a form is sent, a checkbox is clearer. Name it with <label htmlFor>, aria-label or
// aria-labelledby, and keep that name the same in both states: aria-checked says on or off.
const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
    { checked, defaultChecked = false, onCheckedChange, name, value = 'on', disabled = false, onClick, children, ...props },
    forwardedRef,
) {
    const [ownChecked, setOwnChecked] = useState(defaultChecked)
    const isControlled = checked !== undefined
    const isChecked = isControlled ? checked : ownChecked
    const innerRef = useRef<HTMLButtonElement | null>(null)

    const setRef = useCallback(
        (node: HTMLButtonElement | null) => {
            innerRef.current = node
            if (typeof forwardedRef === 'function') forwardedRef(node)
            else if (forwardedRef) forwardedRef.current = node
        },
        [forwardedRef],
    )

    useEffect(() => warnIfUnnamed(innerRef.current), [])

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        // Call event.preventDefault() in your onClick to cancel the toggle
        if (event.defaultPrevented) return
        if (!isControlled) setOwnChecked(!isChecked)
        onCheckedChange?.(!isChecked)
    }

    return (
        <SwitchContext.Provider value={{ checked: isChecked, disabled }}>
            <button
                type="button"
                {...props}
                ref={setRef}
                role="switch"
                aria-checked={isChecked}
                disabled={disabled}
                {...stateAttributes(isChecked, disabled)}
                onClick={handleClick}
            >
                {children}
            </button>
            {name !== undefined && isChecked && <input type="hidden" name={name} value={value} disabled={disabled} />}
        </SwitchContext.Provider>
    )
})

export default Switch

// The moving knob. Decorative (aria-hidden); style it with data-checked / data-state
export function SwitchThumb(props: React.ComponentPropsWithoutRef<'span'>) {
    const context = useContext(SwitchContext)
    if (!context) throw new Error('Switch.Thumb must be used inside <Switch>')
    return <span aria-hidden="true" {...props} {...stateAttributes(context.checked, context.disabled)} />
}
