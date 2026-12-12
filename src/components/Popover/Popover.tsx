"use client"
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { focusInitial } from '../Dialog/dom'
import { contains, onPressOutside } from '../Menu/dom'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type PopoverContextValue = {
    open: boolean
    show: () => void
    close: (returnFocus: boolean) => void
    trigger: React.RefObject<HTMLButtonElement | null>
    content: React.RefObject<HTMLDivElement | null>
    contentId: string
    titleId: string
    hasTitle: boolean
    setHasTitle: (has: boolean) => void
}

const PopoverContext = createContext<PopoverContextValue | null>(null)

function usePopover() {
    const context = useContext(PopoverContext)
    if (!context) throw new Error('Popover parts must be used inside <Popover>')
    return context
}

export type PopoverProps = React.ComponentPropsWithoutRef<'div'> & {
    // Controlled
    open?: boolean
    // Uncontrolled starting value
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
}

// Holds the state. The <div> it renders is there to position the popover against: give it
// `relative` and the content `absolute`. data-open is set while it's open.
export default function Popover({ children, open, defaultOpen = false, onOpenChange, ...props }: PopoverProps) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen)
    const isControlled = open !== undefined
    const isOpen = isControlled ? open : ownOpen
    const [hasTitle, setHasTitle] = useState(false)
    const trigger = useRef<HTMLButtonElement | null>(null)
    const content = useRef<HTMLDivElement | null>(null)
    const contentId = useId()
    const titleId = useId()

    const setOpen = (next: boolean) => {
        if (next === isOpen) return
        if (!isControlled) setOwnOpen(next)
        onOpenChange?.(next)
    }

    const close = (returnFocus: boolean) => {
        setOpen(false)
        if (returnFocus) trigger.current?.focus()
    }

    return (
        <PopoverContext.Provider
            value={{ open: isOpen, show: () => setOpen(true), close, trigger, content, contentId, titleId, hasTitle, setHasTitle }}
        >
            <div {...props} data-open={isOpen ? '' : undefined}>
                {children}
            </div>
        </PopoverContext.Provider>
    )
}

// The button that opens and closes the popover
export function PopoverTrigger({ children, onClick, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const { open, show, close, trigger, contentId } = usePopover()

    return (
        <button
            {...props}
            ref={trigger}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? contentId : undefined}
            onClick={(event) => {
                onClick?.(event)
                // Call event.preventDefault() in your onClick to keep it as it is
                if (event.defaultPrevented) return
                if (open) close(false)
                else show()
            }}
        >
            {children}
        </button>
    )
}

// The floating panel: a non-modal dialog. The page around it stays usable; Escape, a press
// outside or moving focus out closes it. Name it with Popover.Title or aria-label.
export function PopoverContent({ children, onKeyDown, onBlur, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const { open, close, trigger, content, contentId, titleId, hasTitle } = usePopover()

    // The latest close, for the document listener
    const closeRef = useRef(close)
    useIsomorphicLayoutEffect(() => {
        closeRef.current = close
    })

    useIsomorphicLayoutEffect(() => {
        if (!open || !content.current) return
        focusInitial(content.current)
        return onPressOutside(() => [content.current, trigger.current], () => closeRef.current(false))
    }, [open, content, trigger])

    return (
        <div
            aria-labelledby={props['aria-label'] ? undefined : hasTitle ? titleId : undefined}
            {...props}
            ref={content}
            id={contentId}
            role="dialog"
            hidden={!open}
            onKeyDown={(event) => {
                onKeyDown?.(event)
                if (event.defaultPrevented || event.key !== 'Escape') return
                // Stop here, so a Dialog around the popover stays open
                event.preventDefault()
                event.stopPropagation()
                close(true)
            }}
            onBlur={(event) => {
                onBlur?.(event)
                // Focus moved somewhere else on the page (Tab past the end, a click on another field)
                if (event.relatedTarget && !contains(event.relatedTarget, content.current, trigger.current)) close(false)
            }}
        >
            {children}
        </div>
    )
}

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

// Names the popover (aria-labelledby). A heading, h2 by default.
export function PopoverTitle({ children, headingTag = 'h2', ...props }: React.ComponentPropsWithoutRef<'h2'> & { headingTag?: HeadingTag }) {
    const { titleId, setHasTitle } = usePopover()
    const Heading = headingTag

    useIsomorphicLayoutEffect(() => {
        setHasTitle(true)
        return () => setHasTitle(false)
    }, [setHasTitle])

    return (
        <Heading {...props} id={titleId}>
            {children}
        </Heading>
    )
}

// A button that closes the popover and gives focus back to the trigger
export function PopoverClose({ children, onClick, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const { close } = usePopover()

    return (
        <button
            {...props}
            type="button"
            onClick={(event) => {
                onClick?.(event)
                if (event.defaultPrevented) return
                close(true)
            }}
        >
            {children}
        </button>
    )
}
