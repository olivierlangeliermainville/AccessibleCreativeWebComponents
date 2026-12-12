"use client"
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { focusInitial, isOnBackdrop, lockScroll, restoreFocus, warnIfUnnamed } from './dom'

// useLayoutEffect opens the dialog before paint; on the server there is nothing to open
const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type DialogContextValue = {
    open: boolean
    setOpen: (open: boolean) => void
    contentId: string
    titleId: string
    descriptionId: string
    hasTitle: boolean
    setHasTitle: (has: boolean) => void
    hasDescription: boolean
    setHasDescription: (has: boolean) => void
    trigger: React.RefObject<HTMLButtonElement | null>
}

const DialogContext = createContext<DialogContextValue | null>(null)

function useDialog() {
    const context = useContext(DialogContext)
    if (!context) throw new Error('Dialog parts must be used inside <Dialog>')
    return context
}

export type DialogProps = {
    children?: React.ReactNode
    // Controlled
    open?: boolean
    // Uncontrolled starting value
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
}

// Holds the state. Renders no element of its own.
export default function Dialog({ children, open, defaultOpen = false, onOpenChange }: DialogProps) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen)
    const isControlled = open !== undefined
    const isOpen = isControlled ? open : ownOpen

    const [hasTitle, setHasTitle] = useState(false)
    const [hasDescription, setHasDescription] = useState(false)
    const contentId = useId()
    const titleId = useId()
    const descriptionId = useId()
    const trigger = useRef<HTMLButtonElement | null>(null)

    const setOpen = (next: boolean) => {
        if (next === isOpen) return
        if (!isControlled) setOwnOpen(next)
        onOpenChange?.(next)
    }

    return (
        <DialogContext.Provider
            value={{
                open: isOpen,
                setOpen,
                contentId,
                titleId,
                descriptionId,
                hasTitle,
                setHasTitle,
                hasDescription,
                setHasDescription,
                trigger,
            }}
        >
            {children}
        </DialogContext.Provider>
    )
}

type TriggerProps = React.ComponentPropsWithoutRef<'button'>

// The button that opens the dialog. Focus comes back here when it closes.
export function DialogTrigger({ children, onClick, ...props }: TriggerProps) {
    const { open, setOpen, contentId, trigger } = useDialog()

    return (
        <button
            {...props}
            ref={trigger}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={contentId}
            onClick={(event) => {
                onClick?.(event)
                // Call event.preventDefault() in your onClick to keep it closed
                if (event.defaultPrevented) return
                setOpen(true)
            }}
        >
            {children}
        </button>
    )
}

export type DialogContentProps = React.ComponentPropsWithoutRef<'dialog'> & {
    // Escape closes the dialog. preventDefault in onCancel also keeps it open
    closeOnEscape?: boolean
    // A click on the backdrop closes the dialog. Defaults to false for role="alertdialog"
    closeOnBackdropClick?: boolean
}

// The dialog itself: a native <dialog> opened with showModal(), so the rest of the page is inert
// and the dialog sits above everything without a portal. Style the backdrop with ::backdrop.
export function DialogContent({
    children,
    closeOnEscape = true,
    closeOnBackdropClick,
    onCancel,
    onClose,
    onPointerDown,
    onClick,
    ...props
}: DialogContentProps) {
    const { open, setOpen, contentId, titleId, descriptionId, hasTitle, hasDescription, trigger } = useDialog()
    const ref = useRef<HTMLDialogElement>(null)
    const pressedOnBackdrop = useRef(false)
    const backdropCloses = closeOnBackdropClick ?? props.role !== 'alertdialog'

    // The latest setOpen, for the native close event
    const setOpenRef = useRef(setOpen)
    useIsomorphicLayoutEffect(() => {
        setOpenRef.current = setOpen
    })

    useIsomorphicLayoutEffect(() => {
        const dialog = ref.current
        if (!open || !dialog) return

        const previous = document.activeElement
        if (!dialog.open) dialog.showModal()
        const unlock = lockScroll()
        focusInitial(dialog)
        warnIfUnnamed(dialog, titleId)

        return () => {
            unlock()
            if (dialog.open) dialog.close()
            restoreFocus(previous, trigger.current)
        }
    }, [open, trigger, titleId])

    return (
        <dialog
            {...props}
            ref={ref}
            id={contentId}
            aria-labelledby={props['aria-labelledby'] ?? (hasTitle ? titleId : undefined)}
            aria-describedby={props['aria-describedby'] ?? (hasDescription ? descriptionId : undefined)}
            onCancel={(event) => {
                onCancel?.(event)
                // Escape: we close through state instead, so controlled dialogs stay in charge
                const keepOpen = event.defaultPrevented || !closeOnEscape
                event.preventDefault()
                if (!keepOpen) setOpen(false)
            }}
            onClose={(event) => {
                onClose?.(event)
                // Closed some other way (a <form method="dialog">, the browser): bring state along
                setOpenRef.current(false)
            }}
            onPointerDown={(event) => {
                onPointerDown?.(event)
                pressedOnBackdrop.current = !!ref.current && isOnBackdrop(ref.current, event)
            }}
            onClick={(event) => {
                onClick?.(event)
                // Both the press and the release must be on the backdrop, so dragging a text
                // selection out of the dialog doesn't close it
                const onBackdrop = pressedOnBackdrop.current && !!ref.current && isOnBackdrop(ref.current, event)
                pressedOnBackdrop.current = false
                if (onBackdrop && backdropCloses && !event.defaultPrevented) setOpen(false)
            }}
        >
            {children}
        </dialog>
    )
}

type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

type TitleProps = React.ComponentPropsWithoutRef<'h2'> & {
    headingTag?: HeadingTag
}

// Names the dialog (aria-labelledby). A heading, h2 by default.
export function DialogTitle({ children, headingTag = 'h2', ...props }: TitleProps) {
    const { titleId, setHasTitle } = useDialog()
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

// Describes the dialog (aria-describedby). Keep it short: screen readers read it on open.
export function DialogDescription({ children, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const { descriptionId, setHasDescription } = useDialog()

    useIsomorphicLayoutEffect(() => {
        setHasDescription(true)
        return () => setHasDescription(false)
    }, [setHasDescription])

    return (
        <div {...props} id={descriptionId}>
            {children}
        </div>
    )
}

// A button that closes the dialog. Use as many as you like (✕, Cancel, Done).
export function DialogClose({ children, onClick, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const { setOpen } = useDialog()

    return (
        <button
            {...props}
            type="button"
            onClick={(event) => {
                onClick?.(event)
                // Call event.preventDefault() in your onClick to keep it open (unsaved changes…)
                if (event.defaultPrevented) return
                setOpen(false)
            }}
        >
            {children}
        </button>
    )
}
