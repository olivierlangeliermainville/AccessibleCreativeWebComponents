"use client"
import { useEffect, useRef, useState } from 'react'
import { DismissContext, useAlertDismiss } from './context'
import { MOUNT_DELAY, type Politeness } from './announce'
import { createDismiss, type DismissController, type DismissReason, type SwipeDirection } from './dismiss'

export type AlertProps = React.ComponentPropsWithoutRef<'div'> & {
    // assertive (default, role="alert") interrupts: for errors and anything urgent.
    // polite (role="status") waits: for "Saved", "3 results"
    politeness?: Politeness
    // Shows the content a moment after the region mounts, so screen readers announce it.
    // Turn off for content that is there on page load (server-rendered errors): it renders at once
    delayOnMount?: boolean
    // ms before it dismisses itself. Paused while hovered, focused, dragged or the tab is hidden.
    // Only for messages that are also found elsewhere: see DECISIONS.md (WCAG 2.2.1)
    dismissAfter?: number
    // Lets it be dragged out that way. Pair it with an AlertClose: dragging can't be the only way (WCAG 2.5.7)
    swipeDirection?: SwipeDirection
    // px past which a release dismisses (default 80). A fast flick dismisses too
    swipeThreshold?: number
    // The exit begins: data-state="closing" is on, so CSS exit animations run
    onDismissStart?: (reason: DismissReason) => void
    // The exit animations finished. The alert renders nothing from here on; unmount it
    onDismiss?: (reason: DismissReason) => void
}

// A message screen readers read out as soon as it appears or changes, without moving focus.
// Keep it mounted and change its children, or mount it with the message: both are announced.
export default function Alert({
    children,
    politeness = 'assertive',
    delayOnMount = true,
    dismissAfter,
    swipeDirection,
    swipeThreshold,
    onDismissStart,
    onDismiss,
    ...props
}: AlertProps) {
    const [ready, setReady] = useState(!delayOnMount)
    const [dismissed, setDismissed] = useState(false)
    const ref = useRef<HTMLDivElement>(null)
    const controller = useRef<DismissController | null>(null)
    // The latest callbacks, so changing them doesn't restart the timer
    const handlers = useRef({ onDismissStart, onDismiss })
    useEffect(() => {
        handlers.current = { onDismissStart, onDismiss }
    })

    useEffect(() => {
        if (ready) return
        const timer = setTimeout(() => setReady(true), MOUNT_DELAY)
        return () => clearTimeout(timer)
    }, [ready])

    useEffect(() => {
        if (!ready || dismissed || !ref.current) return
        const c = createDismiss(ref.current, {
            dismissAfter,
            swipeDirection,
            swipeThreshold,
            onDismissStart: (reason) => handlers.current.onDismissStart?.(reason),
            onDismiss: (reason) => {
                setDismissed(true)
                handlers.current.onDismiss?.(reason)
            },
        })
        controller.current = c
        return () => {
            c.destroy()
            controller.current = null
        }
    }, [ready, dismissed, dismissAfter, swipeDirection, swipeThreshold])

    if (dismissed) return null

    return (
        <DismissContext.Provider value={(reason = 'close') => controller.current?.dismiss(reason)}>
            <div {...props} ref={ref} role={politeness === 'assertive' ? 'alert' : 'status'} aria-atomic="true">
                {ready ? children : null}
            </div>
        </DismissContext.Provider>
    )
}

// A button that dismisses the alert, with its exit animation. The way to close it without dragging
export function AlertClose({ children, onClick, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const dismiss = useAlertDismiss()

    return (
        <button
            {...props}
            type="button"
            onClick={(event) => {
                onClick?.(event)
                // Call event.preventDefault() in your onClick to keep it
                if (event.defaultPrevented) return
                dismiss('close')
            }}
        >
            {children}
        </button>
    )
}
