"use client"
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { contains, createTypeahead, focusItem, menuKeydown, onPressOutside, triggerKeyTarget, type FocusTarget } from './dom'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type MenuContextValue = {
    open: boolean
    // Opens and says where focus lands, or closes and says whether focus goes back to the trigger
    show: (focus: FocusTarget) => void
    close: (returnFocus: boolean) => void
    focusOnOpen: React.RefObject<FocusTarget>
    trigger: React.RefObject<HTMLButtonElement | null>
    content: React.RefObject<HTMLDivElement | null>
    triggerId: string
    contentId: string
}

const MenuContext = createContext<MenuContextValue | null>(null)

function useMenu() {
    const context = useContext(MenuContext)
    if (!context) throw new Error('Menu parts must be used inside <Menu>')
    return context
}

export type MenuProps = React.ComponentPropsWithoutRef<'div'> & {
    // Controlled
    open?: boolean
    // Uncontrolled starting value
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
}

// Holds the state. The <div> it renders is there to position the menu against: give it
// `relative` and the content `absolute`. data-open is set while the menu is open.
export default function Menu({ children, open, defaultOpen = false, onOpenChange, ...props }: MenuProps) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen)
    const isControlled = open !== undefined
    const isOpen = isControlled ? open : ownOpen

    const focusOnOpen = useRef<FocusTarget>('first')
    const trigger = useRef<HTMLButtonElement | null>(null)
    const content = useRef<HTMLDivElement | null>(null)
    const triggerId = useId()
    const contentId = useId()

    const setOpen = (next: boolean) => {
        if (next === isOpen) return
        if (!isControlled) setOwnOpen(next)
        onOpenChange?.(next)
    }

    const show = (focus: FocusTarget) => {
        focusOnOpen.current = focus
        setOpen(true)
    }

    const close = (returnFocus: boolean) => {
        setOpen(false)
        if (returnFocus) trigger.current?.focus()
    }

    return (
        <MenuContext.Provider value={{ open: isOpen, show, close, focusOnOpen, trigger, content, triggerId, contentId }}>
            <div {...props} data-open={isOpen ? '' : undefined}>
                {children}
            </div>
        </MenuContext.Provider>
    )
}

// The button that opens the menu
export function MenuTrigger({ children, onClick, onKeyDown, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const { open, show, close, trigger, triggerId, contentId } = useMenu()

    return (
        <button
            {...props}
            ref={trigger}
            id={triggerId}
            type="button"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? contentId : undefined}
            onClick={(event) => {
                onClick?.(event)
                // Call event.preventDefault() in your onClick to keep it from opening
                if (event.defaultPrevented) return
                if (open) close(false)
                else show('first')
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event)
                if (event.defaultPrevented) return
                const target = triggerKeyTarget(event.key)
                if (!target) return
                event.preventDefault()
                show(target)
            }}
        >
            {children}
        </button>
    )
}

// The menu itself. Hidden while closed, and named by the trigger unless you give it aria-label.
export function MenuContent({ children, onKeyDown, onBlur, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const menu = useMenu()
    const typeahead = useRef(createTypeahead())
    const { open, close, content, trigger, focusOnOpen } = menu

    // The latest close, for the document listener
    const closeRef = useRef(close)
    useIsomorphicLayoutEffect(() => {
        closeRef.current = close
    })

    useIsomorphicLayoutEffect(() => {
        if (!open || !content.current) return
        focusItem(content.current, focusOnOpen.current)
        const ahead = typeahead.current
        const stop = onPressOutside(() => [content.current, trigger.current], () => closeRef.current(false))
        return () => {
            stop()
            ahead.reset()
        }
    }, [open, content, trigger, focusOnOpen])

    return (
        <div
            aria-labelledby={props['aria-label'] ? undefined : menu.triggerId}
            {...props}
            ref={content}
            id={menu.contentId}
            role="menu"
            tabIndex={-1}
            hidden={!open}
            onKeyDown={(event) => {
                onKeyDown?.(event)
                if (event.defaultPrevented || !content.current) return
                menuKeydown(event, content.current, typeahead.current, close)
            }}
            onBlur={(event) => {
                onBlur?.(event)
                // Focus moved somewhere else on the page (not a click on empty space in the menu)
                if (event.relatedTarget && !contains(event.relatedTarget, content.current, trigger.current)) close(false)
            }}
        >
            {children}
        </div>
    )
}

// What onSelect receives. Call preventDefault() to keep the menu open
export type MenuSelectEvent = Event

type ItemBaseProps = {
    disabled?: boolean
    // Called when the item is chosen by click, Enter or Space
    onSelect?: (event: MenuSelectEvent) => void
    // What typeahead matches, when the visible text isn't plain (icons, shortcuts)
    textValue?: string
}

// Shared by every kind of item: focus on hover, activation, and closing afterwards
function useItem(disabled: boolean | undefined, onSelect: ((event: MenuSelectEvent) => void) | undefined) {
    const menu = useMenu()

    const activate = (event: React.MouseEvent<HTMLElement>, before?: () => void) => {
        if (disabled) {
            // Also stops a link from navigating
            event.preventDefault()
            return false
        }
        before?.()
        const select = new Event('menuselect', { cancelable: true })
        onSelect?.(select)
        if (!select.defaultPrevented) menu.close(true)
        return true
    }

    const hoverFocus = (event: React.PointerEvent<HTMLElement>) => {
        // Pointer and keyboard share one position, so arrows continue from the hovered item
        if (!disabled && document.activeElement !== event.currentTarget) event.currentTarget.focus()
    }

    return { activate, hoverFocus }
}

export type MenuItemProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> &
    ItemBaseProps & {
        // Makes the item a link (<a role="menuitem">)
        href?: string
        target?: string
        rel?: string
    }

// One action in the menu. With href it's a link.
export function MenuItem({ children, disabled, onSelect, textValue, href, onClick, onPointerMove, ...props }: MenuItemProps) {
    const { activate, hoverFocus } = useItem(disabled, onSelect)
    const Tag = href ? 'a' : 'div'

    return (
        <Tag
            {...(props as React.HTMLAttributes<HTMLElement>)}
            href={href}
            role="menuitem"
            tabIndex={-1}
            aria-disabled={disabled || undefined}
            data-disabled={disabled ? '' : undefined}
            data-text-value={textValue}
            onClick={(event: React.MouseEvent<HTMLElement>) => {
                if (!disabled) {
                    onClick?.(event as React.MouseEvent<HTMLDivElement>)
                    // Call event.preventDefault() in your onClick to cancel the item
                    if (event.defaultPrevented) return
                }
                activate(event)
            }}
            onPointerMove={(event: React.PointerEvent<HTMLElement>) => {
                onPointerMove?.(event as React.PointerEvent<HTMLDivElement>)
                hoverFocus(event)
            }}
        >
            {children}
        </Tag>
    )
}

export type MenuCheckboxItemProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect' | 'children'> &
    ItemBaseProps & {
        // Controlled
        checked?: boolean
        // Uncontrolled starting value
        defaultChecked?: boolean
        onCheckedChange?: (checked: boolean) => void
        // A function gets { checked }, to draw a check mark
        children?: ReactNode | ((state: { checked: boolean }) => ReactNode)
    }

// An on/off option (Show grid, Word wrap). Closes the menu like any item; preventDefault in onSelect keeps it open.
export function MenuCheckboxItem({
    children,
    disabled,
    onSelect,
    textValue,
    checked,
    defaultChecked = false,
    onCheckedChange,
    onClick,
    onPointerMove,
    ...props
}: MenuCheckboxItemProps) {
    const [ownChecked, setOwnChecked] = useState(defaultChecked)
    const isControlled = checked !== undefined
    const isChecked = isControlled ? checked : ownChecked
    const { activate, hoverFocus } = useItem(disabled, onSelect)

    return (
        <div
            {...props}
            role="menuitemcheckbox"
            tabIndex={-1}
            aria-checked={isChecked}
            aria-disabled={disabled || undefined}
            data-disabled={disabled ? '' : undefined}
            data-checked={isChecked ? '' : undefined}
            data-text-value={textValue}
            onClick={(event) => {
                if (!disabled) {
                    onClick?.(event)
                    if (event.defaultPrevented) return
                }
                activate(event, () => {
                    if (!isControlled) setOwnChecked(!isChecked)
                    onCheckedChange?.(!isChecked)
                })
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event)
                hoverFocus(event)
            }}
        >
            {typeof children === 'function' ? children({ checked: isChecked }) : children}
        </div>
    )
}

// A line between groups of items. Not focusable.
export function MenuSeparator(props: React.ComponentPropsWithoutRef<'div'>) {
    return <div {...props} role="separator" />
}
