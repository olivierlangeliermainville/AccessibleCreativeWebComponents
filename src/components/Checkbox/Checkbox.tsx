"use client"
import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { stateAttributes, syncInput, warnIfUnnamed, type CheckedState } from './shared'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

export type CheckboxProps = Omit<React.ComponentPropsWithoutRef<'input'>, 'type' | 'checked' | 'defaultChecked'> & {
    // Controlled: true, false or 'mixed' (some of a group checked)
    checked?: CheckedState
    // Uncontrolled starting value
    defaultChecked?: CheckedState
    // Called with the new value; a mixed checkbox becomes checked when clicked
    onCheckedChange?: (checked: boolean) => void
}

// A native <input type="checkbox"> with a third, mixed state. Style it with appearance-none and
// data-state="checked|unchecked|mixed", or hide it visually and style a sibling (peer-data-[…]).
// Name it by wrapping it in a <label> or with <label htmlFor>.
const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
    { checked, defaultChecked = false, onCheckedChange, onChange, ...props },
    forwardedRef,
) {
    const [ownChecked, setOwnChecked] = useState<CheckedState>(defaultChecked)
    const isControlled = checked !== undefined
    const state = isControlled ? checked : ownChecked
    const innerRef = useRef<HTMLInputElement | null>(null)

    const setRef = useCallback(
        (node: HTMLInputElement | null) => {
            innerRef.current = node
            if (typeof forwardedRef === 'function') forwardedRef(node)
            else if (forwardedRef) forwardedRef.current = node
        },
        [forwardedRef],
    )

    const latest = useRef(state)
    // After every render: React doesn't know indeterminate
    useIsomorphicLayoutEffect(() => {
        latest.current = state
        syncInput(innerRef.current, state)
    })
    useEffect(() => warnIfUnnamed(innerRef.current), [])

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        onChange?.(event)
        const next = event.currentTarget.checked
        if (!isControlled) setOwnChecked(next)
        onCheckedChange?.(next)
        // If the parent keeps the old value nothing re-renders, so put the DOM back to the latest state
        if (isControlled) queueMicrotask(() => syncInput(innerRef.current, latest.current))
    }

    return (
        <input
            {...props}
            ref={setRef}
            type="checkbox"
            checked={state === true}
            {...stateAttributes(state)}
            onChange={handleChange}
        />
    )
})

export default Checkbox
