"use client"
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import {
    contains,
    createTypeahead,
    focusItem,
    isOwnEvent,
    menubarItems,
    menubarMove,
    menuKeydown,
    moveInMenubar,
    onPressOutside,
    subKeys,
    triggerKeyTarget,
    type FocusTarget,
} from './dom'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type MenuContextValue = {
    open: boolean
    // Opens and says where focus lands (or moves focus there when already open)
    show: (focus: FocusTarget) => void
    // Closes this menu; focus goes back to its trigger when asked
    close: (returnFocus: boolean) => void
    // Closes this menu and every menu it's inside (an item was chosen, or Tab)
    closeAll: (returnFocus: boolean) => void
    focusOnOpen: React.RefObject<FocusTarget>
    trigger: React.RefObject<HTMLElement | null>
    content: React.RefObject<HTMLDivElement | null>
    triggerId: string
    contentId: string
    isSub: boolean
}

const MenuContext = createContext<MenuContextValue | null>(null)

function useMenu(part = 'Menu parts') {
    const context = useContext(MenuContext)
    if (!context) throw new Error(`${part} must be used inside <Menu>`)
    return context
}

type MenubarContextValue = {
    openId: string | null
    setOpen: (triggerId: string, open: boolean) => void
    // The trigger that has the tab stop
    activeId: string | null
    setActiveId: (id: string) => void
    el: React.RefObject<HTMLDivElement | null>
}

const MenubarContext = createContext<MenubarContextValue | null>(null)

// State shared by Menu and Menu.Sub. A submenu inside a menubar menu keeps its own state (topLevel false)
function useMenuState(open: boolean | undefined, defaultOpen: boolean, onOpenChange: ((open: boolean) => void) | undefined, topLevel = true) {
    const bar = useContext(MenubarContext)
    const menubar = topLevel ? bar : null
    const [ownOpen, setOwnOpen] = useState(defaultOpen)
    const triggerId = useId()
    const contentId = useId()
    const isControlled = open !== undefined
    // Inside a Menubar, the bar decides which one menu is open
    const isOpen = menubar ? menubar.openId === triggerId : isControlled ? open : ownOpen

    const focusOnOpen = useRef<FocusTarget>('first')
    const trigger = useRef<HTMLElement | null>(null)
    const content = useRef<HTMLDivElement | null>(null)

    const setOpen = (next: boolean) => {
        if (next === isOpen) return
        if (menubar) menubar.setOpen(triggerId, next)
        else if (!isControlled) setOwnOpen(next)
        onOpenChange?.(next)
    }

    const show = (focus: FocusTarget) => {
        focusOnOpen.current = focus
        if (isOpen && content.current) focusItem(content.current, focus)
        else setOpen(true)
    }

    const close = (returnFocus: boolean) => {
        setOpen(false)
        if (returnFocus) trigger.current?.focus()
    }

    return { isOpen, setOpen, show, close, focusOnOpen, trigger, content, triggerId, contentId, inMenubar: !!menubar }
}

export type MenuProps = React.ComponentPropsWithoutRef<'div'> & {
    // Controlled (ignored inside a Menubar, which opens one menu at a time)
    open?: boolean
    // Uncontrolled starting value
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
}

// Holds the state. The <div> it renders is there to position the menu against: give it
// `relative` and the content `absolute`. data-open is set while the menu is open.
export default function Menu({ children, open, defaultOpen = false, onOpenChange, ...props }: MenuProps) {
    const state = useMenuState(open, defaultOpen, onOpenChange)
    const { isOpen, show, close, focusOnOpen, trigger, content, triggerId, contentId, inMenubar } = state

    return (
        <MenuContext.Provider value={{ open: isOpen, show, close, closeAll: close, focusOnOpen, trigger, content, triggerId, contentId, isSub: false }}>
            <div role={inMenubar ? 'none' : undefined} {...props} data-open={isOpen ? '' : undefined}>
                {children}
            </div>
        </MenuContext.Provider>
    )
}

// The button that opens the menu. Inside a Menubar it is one of the bar's items (role="menuitem")
export function MenuTrigger({ children, onClick, onKeyDown, onFocus, onPointerEnter, ...props }: React.ComponentPropsWithoutRef<'button'>) {
    const { open, show, close, trigger, triggerId, contentId } = useMenu()
    const menubar = useContext(MenubarContext)
    const menubarEl = menubar?.el

    return (
        <button
            {...props}
            ref={trigger as React.RefObject<HTMLButtonElement | null>}
            id={triggerId}
            type="button"
            role={menubar ? 'menuitem' : undefined}
            // One tab stop for the whole bar
            tabIndex={menubar ? (menubar.activeId === null || menubar.activeId === triggerId ? 0 : -1) : props.tabIndex}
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
                if (event.key === 'Escape' && open) {
                    event.preventDefault()
                    close(true)
                    return
                }
                const move = menubar && menubarEl?.current ? menubarMove(event.key, menubarEl.current) : null
                if (move && menubarEl?.current) {
                    event.preventDefault()
                    moveInMenubar(menubarEl.current, event.currentTarget, move, menubar!.openId !== null)
                    return
                }
                const target = triggerKeyTarget(event.key)
                if (!target) return
                event.preventDefault()
                show(target)
            }}
            onFocus={(event) => {
                onFocus?.(event)
                menubar?.setActiveId(triggerId)
            }}
            onPointerEnter={(event) => {
                onPointerEnter?.(event)
                // Once one menu of the bar is open, pointing at another opens that one instead
                if (menubar && menubar.openId !== null && !open) {
                    event.currentTarget.focus()
                    show('none')
                }
            }}
        >
            {children}
        </button>
    )
}

// The menu itself (or a submenu's). Hidden while closed, and named by its trigger unless you give it aria-label.
export function MenuContent({ children, onKeyDown, onBlur, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const menu = useMenu()
    const menubar = useContext(MenubarContext)
    const menubarEl = menubar?.el
    const typeahead = useRef(createTypeahead())
    const { open, close, closeAll, content, trigger, focusOnOpen, isSub } = menu

    // The latest close, for the document listener
    const closeRef = useRef(close)
    useIsomorphicLayoutEffect(() => {
        closeRef.current = close
    })

    useIsomorphicLayoutEffect(() => {
        if (!open || !content.current) return
        focusItem(content.current, focusOnOpen.current)
        const ahead = typeahead.current
        // A submenu sits inside its parent's content, so the parent's listener already covers it
        const stop = isSub ? undefined : onPressOutside(() => [content.current, trigger.current], () => closeRef.current(false))
        return () => {
            stop?.()
            ahead.reset()
        }
    }, [open, content, trigger, focusOnOpen, isSub])

    // In a top-level menu of a menubar, Left and Right move to the previous or next menu
    const moveAlongMenubar = (event: React.KeyboardEvent) => {
        if (isSub || !menubarEl?.current) return false
        const move = menubarMove(event.key, menubarEl.current)
        if (move !== 'next' && move !== 'prev') return false
        event.preventDefault()
        moveInMenubar(menubarEl.current, trigger.current, move, true)
        return true
    }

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
                const el = content.current
                if (event.defaultPrevented || !el) return
                // A key a submenu inside didn't use
                if (!isOwnEvent(event.target, el)) {
                    moveAlongMenubar(event)
                    return
                }
                if (isSub && event.key === subKeys(el).close) {
                    event.preventDefault()
                    close(true)
                    return
                }
                if (moveAlongMenubar(event)) return
                menuKeydown(event, el, typeahead.current, (returnFocus) => (returnFocus ? close(true) : closeAll(false)))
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
        if (!select.defaultPrevented) menu.closeAll(true)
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

const MenuRadioContext = createContext<{ value: string | null; select: (value: string) => void } | null>(null)

export type MenuRadioGroupProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'defaultValue'> & {
    // Controlled
    value?: string | null
    // Uncontrolled starting value
    defaultValue?: string | null
    onValueChange?: (value: string) => void
}

// One choice among a few items (Sort by: Name / Date / Size). Name it with aria-label, or a
// visible heading's id in aria-labelledby, when the menu has more than one group.
export function MenuRadioGroup({ value, defaultValue = null, onValueChange, children, ...props }: MenuRadioGroupProps) {
    const [ownValue, setOwnValue] = useState(defaultValue)
    const isControlled = value !== undefined
    const current = isControlled ? value : ownValue

    const select = (next: string) => {
        if (!isControlled) setOwnValue(next)
        onValueChange?.(next)
    }

    return (
        <MenuRadioContext.Provider value={{ value: current, select }}>
            <div {...props} role="group">
                {children}
            </div>
        </MenuRadioContext.Provider>
    )
}

export type MenuRadioItemProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect' | 'children'> &
    ItemBaseProps & {
        value: string
        // A function gets { checked }, to draw a dot
        children?: ReactNode | ((state: { checked: boolean }) => ReactNode)
    }

export function MenuRadioItem({ value, children, disabled, onSelect, textValue, onClick, onPointerMove, ...props }: MenuRadioItemProps) {
    const group = useContext(MenuRadioContext)
    if (!group) throw new Error('Menu.RadioItem must be used inside <Menu.RadioGroup>')
    const checked = group.value === value
    const { activate, hoverFocus } = useItem(disabled, onSelect)

    return (
        <div
            {...props}
            role="menuitemradio"
            tabIndex={-1}
            aria-checked={checked}
            aria-disabled={disabled || undefined}
            data-disabled={disabled ? '' : undefined}
            data-checked={checked ? '' : undefined}
            data-text-value={textValue}
            onClick={(event) => {
                if (!disabled) {
                    onClick?.(event)
                    if (event.defaultPrevented) return
                }
                activate(event, () => group.select(value))
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event)
                hoverFocus(event)
            }}
        >
            {typeof children === 'function' ? children({ checked }) : children}
        </div>
    )
}

// A nested menu. Put a Menu.SubTrigger and a Menu.Content inside; the <div> it renders is there
// to position the submenu against (relative, and the content absolute at left-full).
export function MenuSub({ children, open, defaultOpen = false, onOpenChange, ...props }: MenuProps) {
    const parent = useMenu('Menu.Sub')
    const { isOpen, setOpen, show, close, focusOnOpen, trigger, content, triggerId, contentId } = useMenuState(open, defaultOpen, onOpenChange, false)
    const closeAll = (returnFocus: boolean) => {
        setOpen(false)
        parent.closeAll(returnFocus)
    }

    // Closing the parent closes this one too, so it doesn't reopen already open
    useEffect(() => {
        if (!parent.open && isOpen) setOpen(false)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [parent.open])

    return (
        <MenuContext.Provider value={{ open: isOpen, show, close, closeAll, focusOnOpen, trigger, content, triggerId, contentId, isSub: true }}>
            <div role="none" {...props} data-open={isOpen ? '' : undefined}>
                {children}
            </div>
        </MenuContext.Provider>
    )
}

export type MenuSubTriggerProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> & Omit<ItemBaseProps, 'onSelect'>

// The item that opens a submenu: click, Enter, Space or Right Arrow (Left in right-to-left pages),
// or pointing at it. Left Arrow or Escape in the submenu comes back here.
export function MenuSubTrigger({ children, disabled, textValue, onClick, onKeyDown, onPointerMove, onBlur, ...props }: MenuSubTriggerProps) {
    const sub = useMenu('Menu.SubTrigger')
    if (!sub.isSub) throw new Error('Menu.SubTrigger must be used inside <Menu.Sub>')
    const { open, show, close, trigger, content, triggerId, contentId } = sub

    return (
        <div
            {...props}
            ref={trigger as React.RefObject<HTMLDivElement | null>}
            id={triggerId}
            role="menuitem"
            tabIndex={-1}
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? contentId : undefined}
            aria-disabled={disabled || undefined}
            data-disabled={disabled ? '' : undefined}
            data-open={open ? '' : undefined}
            data-text-value={textValue}
            onClick={(event) => {
                if (disabled) return
                onClick?.(event)
                if (!event.defaultPrevented) show('first')
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event)
                if (event.defaultPrevented || disabled) return
                if (event.key === subKeys(event.currentTarget).open) {
                    event.preventDefault()
                    show('first')
                }
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event)
                if (disabled) return
                if (document.activeElement !== event.currentTarget) event.currentTarget.focus()
                if (!open) show('none')
            }}
            onBlur={(event) => {
                onBlur?.(event)
                // Moving on to another item of the parent menu closes the submenu
                if (open && !contains(event.relatedTarget, content.current)) close(false)
            }}
        >
            {children}
        </div>
    )
}

// A line between groups of items. Not focusable.
export function MenuSeparator(props: React.ComponentPropsWithoutRef<'div'>) {
    return <div {...props} role="separator" />
}

// A row of menus (File, Edit, View), as in desktop apps. Put Menu components inside: their
// triggers become the bar's items, with one tab stop and Left/Right between them. Name it with aria-label.
export function Menubar({ children, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const [openId, setOpenId] = useState<string | null>(null)
    const [activeId, setActiveId] = useState<string | null>(null)
    const el = useRef<HTMLDivElement | null>(null)

    const setOpen = useCallback((triggerId: string, open: boolean) => {
        setOpenId((current) => (open ? triggerId : current === triggerId ? null : current))
    }, [])

    // The first item takes the tab stop until another gets focus
    useIsomorphicLayoutEffect(() => {
        if (activeId !== null || !el.current) return
        const first = menubarItems(el.current)[0]
        if (first) setActiveId(first.id)
    }, [activeId])

    return (
        <MenubarContext.Provider value={{ openId, setOpen, activeId, setActiveId, el }}>
            <div {...props} ref={el} role="menubar">
                {children}
            </div>
        </MenubarContext.Provider>
    )
}
