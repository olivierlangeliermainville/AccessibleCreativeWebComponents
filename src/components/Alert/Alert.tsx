"use client"
import { useEffect, useState } from 'react'
import { MOUNT_DELAY, type Politeness } from './announce'

export type AlertProps = React.ComponentPropsWithoutRef<'div'> & {
    // assertive (default, role="alert") interrupts: for errors and anything urgent.
    // polite (role="status") waits: for "Saved", "3 results"
    politeness?: Politeness
    // Shows the content a moment after the region mounts, so screen readers announce it.
    // Turn off for content that is there on page load (server-rendered errors): it renders at once
    delayOnMount?: boolean
}

// A message screen readers read out as soon as it appears or changes, without moving focus.
// Keep it mounted and change its children, or mount it with the message: both are announced.
export default function Alert({ children, politeness = 'assertive', delayOnMount = true, ...props }: AlertProps) {
    const [ready, setReady] = useState(!delayOnMount)

    useEffect(() => {
        if (ready) return
        const timer = setTimeout(() => setReady(true), MOUNT_DELAY)
        return () => clearTimeout(timer)
    }, [ready])

    return (
        <div {...props} role={politeness === 'assertive' ? 'alert' : 'status'} aria-atomic="true">
            {ready ? children : null}
        </div>
    )
}
