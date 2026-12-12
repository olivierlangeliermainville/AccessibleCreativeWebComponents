"use client"
import { useState } from 'react'
import { skipTo, visuallyHiddenStyle } from './dom'

export type SkipLinkProps = React.ComponentPropsWithoutRef<'a'> & {
    // The id to skip to, as a hash. Falls back to the page's <main> when no element has that id
    href?: string
    // Hidden until it has focus (default). false keeps it visible all the time
    hideUntilFocused?: boolean
}

// "Skip to main content": the first thing keyboard users reach, so they don't tab through the
// whole header on every page. Put it first in <body>.
export default function SkipLink({
    children = 'Skip to main content',
    href = '#main',
    hideUntilFocused = true,
    style,
    onFocus,
    onBlur,
    onClick,
    ...props
}: SkipLinkProps) {
    const [focused, setFocused] = useState(false)

    return (
        <a
            {...props}
            href={href}
            data-skip-link=""
            // While hidden, only the hiding style applies; once focused, yours does
            style={hideUntilFocused && !focused ? { ...style, ...visuallyHiddenStyle } : style}
            onFocus={(event) => {
                onFocus?.(event)
                setFocused(true)
            }}
            onBlur={(event) => {
                onBlur?.(event)
                setFocused(false)
            }}
            onClick={(event) => {
                onClick?.(event)
                if (event.defaultPrevented) return
                // The hash still changes and scrolls; this also moves focus there
                skipTo(href)
            }}
        >
            {children}
        </a>
    )
}
