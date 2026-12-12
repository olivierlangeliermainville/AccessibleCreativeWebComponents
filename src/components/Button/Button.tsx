"use client"
import { forwardRef, useCallback, useEffect, useRef } from 'react'
import type { CSSProperties, ReactNode } from 'react'

// What the button is doing right now. Passed to className, style and children
// when they are functions, and mirrored as data attributes for plain CSS.
export type ButtonState = {
    disabled: boolean
    loading: boolean
    // Only defined for toggle buttons (anything with aria-pressed)
    pressed: boolean | undefined
}

type StateProp<T> = T | ((state: ButtonState) => T)

export type ButtonProps = Omit<React.ComponentPropsWithoutRef<'button'>, 'className' | 'style' | 'children'> & {
    className?: StateProp<string | undefined>
    style?: StateProp<CSSProperties | undefined>
    children?: StateProp<ReactNode>
    // Blocks activation and marks the button busy. It stays focusable so
    // keyboard and screen reader users don't lose their place.
    loading?: boolean
    // Announced politely by screen readers while loading, e.g. "Saving…"
    loadingLabel?: string
    // Keep a disabled button in the tab order (aria-disabled instead of disabled),
    // so users can still find it and read why it's unavailable.
    focusableWhenDisabled?: boolean
}

const visuallyHidden: CSSProperties = {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    whiteSpace: 'nowrap',
    border: 0,
}

// Bundlers (Vite, webpack, Next) replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}

function resolve<T>(value: StateProp<T>, state: ButtonState): T {
    return typeof value === 'function' ? (value as (state: ButtonState) => T)(state) : value
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
    {
        type = 'button',
        disabled = false,
        loading = false,
        loadingLabel,
        focusableWhenDisabled = false,
        className,
        style,
        children,
        onClick,
        ...props
    },
    forwardedRef,
) {
    const innerRef = useRef<HTMLButtonElement | null>(null)

    const setRef = useCallback(
        (node: HTMLButtonElement | null) => {
            innerRef.current = node
            if (typeof forwardedRef === 'function') forwardedRef(node)
            else if (forwardedRef) forwardedRef.current = node
        },
        [forwardedRef],
    )

    const ariaPressed = props['aria-pressed']
    const state: ButtonState = {
        disabled,
        loading,
        pressed: ariaPressed === undefined ? undefined : ariaPressed === true || ariaPressed === 'true',
    }

    // Native disabled removes the button from the tab order. Loading never does
    // that, because the button usually has focus when the user just clicked it.
    const nativeDisabled = disabled && !focusableWhenDisabled && !loading
    const inactive = disabled || loading

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (inactive) {
            // Also stops form submission for type="submit"
            event.preventDefault()
            return
        }
        onClick?.(event)
    }

    // Icon-only buttons need a name. Warn in development if there is none.
    useEffect(() => {
        if (!isDev()) return
        const node = innerRef.current
        if (!node) return
        const named =
            node.textContent?.trim() ||
            node.getAttribute('aria-label') ||
            node.getAttribute('aria-labelledby') ||
            node.getAttribute('title')
        if (!named) {
            console.warn(
                'Button has no accessible name. Add visible text, aria-label or aria-labelledby (common with icon-only buttons).',
            )
        }
    })

    return (
        <>
            <button
                {...props}
                ref={setRef}
                type={type}
                disabled={nativeDisabled}
                aria-disabled={inactive && !nativeDisabled ? true : undefined}
                aria-busy={loading || undefined}
                data-disabled={disabled ? '' : undefined}
                data-loading={loading ? '' : undefined}
                data-pressed={state.pressed ? '' : undefined}
                className={resolve(className, state)}
                style={resolve(style, state)}
                onClick={handleClick}
            >
                {resolve(children, state)}
            </button>
            {loadingLabel !== undefined && (
                // Rendered all the time so the live region exists before it changes
                <span role="status" style={visuallyHidden}>
                    {loading ? loadingLabel : ''}
                </span>
            )}
        </>
    )
})

export default Button
