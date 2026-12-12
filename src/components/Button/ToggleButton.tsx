"use client"
import { forwardRef, useState } from 'react'
import Button, { type ButtonProps } from './Button'

export type ToggleButtonProps = Omit<ButtonProps, 'aria-pressed'> & {
    // Controlled
    pressed?: boolean
    // Uncontrolled starting value
    defaultPressed?: boolean
    onPressedChange?: (pressed: boolean) => void
}

// A button that stays on or off (bold, mute, favourite).
// Keep the label the same in both states: aria-pressed already tells
// screen readers whether it's on. Changing the label too says it twice.
const ToggleButton = forwardRef<HTMLButtonElement, ToggleButtonProps>(function ToggleButton(
    { pressed, defaultPressed = false, onPressedChange, onClick, ...props },
    ref,
) {
    const [ownPressed, setOwnPressed] = useState(defaultPressed)
    const isControlled = pressed !== undefined
    const isPressed = isControlled ? pressed : ownPressed

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        // Call event.preventDefault() in your onClick to cancel the toggle
        if (event.defaultPrevented) return
        if (!isControlled) setOwnPressed(!isPressed)
        onPressedChange?.(!isPressed)
    }

    return <Button {...props} ref={ref} aria-pressed={isPressed} onClick={handleClick} />
})

export default ToggleButton
