"use client"
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createTooltipController, defaultTiming, isFocusVisible, onEscape } from './controller'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type TooltipContextValue = {
    open: boolean
    contentId: string
    kind: 'description' | 'label'
    // Read in event handlers only. Created on mount, so nothing runs on the server
    controller: React.RefObject<ReturnType<typeof createTooltipController> | null>
}

const TooltipContext = createContext<TooltipContextValue | null>(null)

function useTooltip() {
    const context = useContext(TooltipContext)
    if (!context) throw new Error('Tooltip parts must be used inside <Tooltip>')
    return context
}

export type TooltipProps = Omit<React.ComponentPropsWithoutRef<'span'>, 'onPointerEnter' | 'onPointerLeave'> & {
    // Controlled
    open?: boolean
    // Uncontrolled starting value
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    // Hover time before showing, in ms. Keyboard focus shows at once
    openDelay?: number
    // Time to move the pointer onto the tooltip before it hides, in ms
    closeDelay?: number
    // description (default): the tooltip adds to the trigger's name (aria-describedby).
    // label: the tooltip IS the name, for icon-only buttons (aria-labelledby)
    kind?: 'description' | 'label'
}

// Holds the state and listens for the pointer. The <span> it renders wraps the trigger and the
// tooltip, so the pointer can move from one to the other: give it `relative inline-flex`.
export default function Tooltip({
    children,
    open,
    defaultOpen = false,
    onOpenChange,
    openDelay = defaultTiming.openDelay,
    closeDelay = defaultTiming.closeDelay,
    kind = 'description',
    ...props
}: TooltipProps) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen)
    const isControlled = open !== undefined
    const isOpen = isControlled ? open : ownOpen
    const contentId = useId()

    // The controller lives as long as the component and reads the latest props through this
    const latest = useRef({ isOpen, isControlled, onOpenChange, openDelay, closeDelay })
    useIsomorphicLayoutEffect(() => {
        latest.current = { isOpen, isControlled, onOpenChange, openDelay, closeDelay }
    })

    const controller = useRef<ReturnType<typeof createTooltipController> | null>(null)
    useEffect(() => {
        const created = createTooltipController(
            () => latest.current,
            () => latest.current.isOpen,
            (next) => {
                // Mirror it right away, so a second call in the same tick sees it
                latest.current.isOpen = next
                if (!latest.current.isControlled) setOwnOpen(next)
                latest.current.onOpenChange?.(next)
            },
        )
        controller.current = created
        return () => {
            created.destroy()
            controller.current = null
        }
    }, [])

    // Escape hides it while it shows (WCAG 1.4.13: dismissible), without moving focus
    useEffect(() => {
        if (!isOpen) return
        return onEscape(() => controller.current?.escape() ?? false)
    }, [isOpen])

    return (
        <TooltipContext.Provider value={{ open: isOpen, contentId, kind, controller }}>
            <span
                {...props}
                data-open={isOpen ? '' : undefined}
                onPointerEnter={(event) => controller.current?.pointerEnter(event.pointerType)}
                onPointerLeave={() => controller.current?.pointerLeave()}
            >
                {children}
            </span>
        </TooltipContext.Provider>
    )
}

// The button the tooltip is about. It's described (or named) by the tooltip even while hidden,
// so screen readers get the text without hovering.
export function TooltipTrigger({ children, onFocus, onBlur, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const { contentId, kind, controller } = useTooltip()

    return (
        <button
            type="button"
            {...props}
            aria-describedby={kind === 'description' ? contentId : props['aria-describedby']}
            aria-labelledby={kind === 'label' ? contentId : props['aria-labelledby']}
            onFocus={(event) => {
                onFocus?.(event)
                controller.current?.focus(isFocusVisible(event.currentTarget))
            }}
            onBlur={(event) => {
                onBlur?.(event)
                controller.current?.blur()
            }}
        >
            {children}
        </button>
    )
}

// The tooltip text. Keep it short and non-interactive: nothing in it can be reached with Tab.
// For links or buttons, use a Popover.
export function TooltipContent({ children, ...props }: React.ComponentPropsWithoutRef<'span'>) {
    const { open, contentId } = useTooltip()

    return (
        <span {...props} id={contentId} role="tooltip" hidden={!open}>
            {children}
        </span>
    )
}
