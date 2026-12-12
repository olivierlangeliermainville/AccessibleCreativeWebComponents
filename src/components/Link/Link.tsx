"use client"
import { forwardRef, useCallback, useEffect, useRef } from 'react'
import { visuallyHiddenStyle, warnIfUnnamed } from './shared'

export type LinkCurrent = boolean | 'page' | 'step' | 'location' | 'date' | 'time'

export type LinkProps = Omit<React.ComponentPropsWithoutRef<'a'>, 'target'> & {
    href?: string
    // Marks the link to the page (or step, location…) the user is on: aria-current. true means "page"
    current?: LinkCurrent
    // Opens in a new tab, says so to screen readers, and adds rel="noopener noreferrer"
    newTab?: boolean
    // What screen readers hear after the text when newTab is set. Translate it here
    newTabLabel?: string
    // Leads to another site: rel="external" and data-external, for an icon in your CSS
    external?: boolean
    // Not available right now. Stays readable as a link, but has no href so it can't be followed
    disabled?: boolean
}

// Always a real <a>. A link goes somewhere; for actions, use a Button.
const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
    { children, href, current, newTab, newTabLabel = '(opens in a new tab)', external, disabled, rel, ...props },
    forwardedRef,
) {
    const inner = useRef<HTMLAnchorElement | null>(null)
    const setRef = useCallback(
        (node: HTMLAnchorElement | null) => {
            inner.current = node
            if (typeof forwardedRef === 'function') forwardedRef(node)
            else if (forwardedRef) forwardedRef.current = node
        },
        [forwardedRef],
    )

    useEffect(() => {
        if (inner.current) warnIfUnnamed(inner.current)
    })

    const relValues = new Set((rel ?? '').split(/\s+/).filter(Boolean))
    if (newTab) {
        relValues.add('noopener')
        relValues.add('noreferrer')
    }
    if (external) relValues.add('external')

    return (
        <a
            {...props}
            ref={setRef}
            href={disabled ? undefined : href}
            // Without href an <a> is no longer a link to assistive tech: give the role back
            role={disabled ? 'link' : props.role}
            aria-disabled={disabled || undefined}
            aria-current={current === true ? 'page' : current || undefined}
            target={newTab && !disabled ? '_blank' : undefined}
            rel={relValues.size ? [...relValues].join(' ') : undefined}
            data-current={current ? '' : undefined}
            data-external={external ? '' : undefined}
            data-new-tab={newTab ? '' : undefined}
            data-disabled={disabled ? '' : undefined}
        >
            {children}
            {newTab && <span style={visuallyHiddenStyle}> {newTabLabel}</span>}
        </a>
    )
})

export default Link
