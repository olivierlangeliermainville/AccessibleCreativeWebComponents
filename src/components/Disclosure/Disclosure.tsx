"use client"
import { createContext, useContext, useId, useState, type ReactNode } from 'react'

export type DisclosureState = { open: boolean }

type DisclosureContextValue = {
    open: boolean
    toggle: () => void
    panelId: string
}

const DisclosureContext = createContext<DisclosureContextValue | null>(null)

function useDisclosure() {
    const context = useContext(DisclosureContext)
    if (!context) throw new Error('Disclosure parts must be used inside <Disclosure>')
    return context
}

export type DisclosureProps = React.ComponentPropsWithoutRef<'div'> & {
    // Controlled
    open?: boolean
    // Uncontrolled starting value
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
}

// A button that shows and hides one piece of content ("Show details", "Read more").
// For a group of them, use Accordion.
export default function Disclosure({ children, open, defaultOpen = false, onOpenChange, ...props }: DisclosureProps) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen)
    const isControlled = open !== undefined
    const isOpen = isControlled ? open : ownOpen
    const panelId = useId()

    const toggle = () => {
        if (!isControlled) setOwnOpen(!isOpen)
        onOpenChange?.(!isOpen)
    }

    return (
        <DisclosureContext.Provider value={{ open: isOpen, toggle, panelId }}>
            {/* data-open lets you style anything inside from the root, e.g. group-data-[open]:rotate-180 */}
            <div {...props} data-open={isOpen ? '' : undefined}>
                {children}
            </div>
        </DisclosureContext.Provider>
    )
}

type TriggerProps = Omit<React.ComponentPropsWithoutRef<'button'>, 'children'> & {
    // A function gets { open }, to swap an icon. Keep the text the same: aria-expanded already says it
    children?: ReactNode | ((state: DisclosureState) => ReactNode)
}

// The button. Not wrapped in a heading: put it in one yourself if it introduces a section.
export function DisclosureTrigger({ children, onClick, ...props }: TriggerProps) {
    const { open, toggle, panelId } = useDisclosure()

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        // Call event.preventDefault() in your onClick to cancel the toggle
        if (event.defaultPrevented) return
        toggle()
    }

    return (
        <button
            {...props}
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={handleClick}
        >
            {typeof children === 'function' ? children({ open }) : children}
        </button>
    )
}

type PanelProps = React.ComponentPropsWithoutRef<'div'>

// The content. Stays in the DOM while closed, with `hidden`.
export function DisclosurePanel({ children, ...props }: PanelProps) {
    const { open, panelId } = useDisclosure()

    return (
        <div {...props} id={panelId} hidden={!open}>
            {children}
        </div>
    )
}
