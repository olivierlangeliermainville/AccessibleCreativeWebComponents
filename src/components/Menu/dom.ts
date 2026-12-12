// Framework-neutral Menu code, shared by the React and Vue builds
import { ownItems, rovingTarget } from '../Helpers/roving'

// 'none' opens without moving focus (a submenu or menubar menu opened by hover)
export type FocusTarget = 'first' | 'last' | 'menu' | 'none'

// This menu's items only (menuitem, menuitemcheckbox, menuitemradio). Disabled ones count:
// in a menu they stay focusable, so users can find them
export const menuItems = (menu: HTMLElement) =>
    ownItems(menu, '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]', '[role="menu"]')

// What typeahead matches against: data-text-value when given (items with icons), else the text
export const textOf = (item: HTMLElement) => (item.getAttribute('data-text-value') ?? item.textContent ?? '').trim().toLowerCase()

export function focusItem(menu: HTMLElement, where: FocusTarget) {
    if (where === 'none') return
    const items = menuItems(menu)
    const target = where === 'menu' ? null : where === 'first' ? items[0] : items[items.length - 1]
    ;(target ?? menu).focus()
}

/**
 * Type to jump: letters typed within half a second build a search ("de" finds "Delete" before
 * "Download" when both start with d). Pressing the same letter again cycles through its matches.
 */
export function createTypeahead(timeout = 500, text: (item: HTMLElement) => string = textOf) {
    let buffer = ''
    let timer: ReturnType<typeof setTimeout> | undefined

    const reset = () => {
        buffer = ''
        clearTimeout(timer)
    }

    return {
        get typing() {
            return buffer.length > 0
        },
        reset,
        find(key: string, items: HTMLElement[], current: HTMLElement | null) {
            clearTimeout(timer)
            timer = setTimeout(reset, timeout)
            buffer += key.toLowerCase()

            const start = current ? items.indexOf(current) : -1
            const repeated = buffer.split('').every((c) => c === buffer[0])
            const search = repeated ? buffer[0] : buffer
            // One letter: start after the current item, to cycle. A longer search: the current
            // item may still match, so it's checked first
            const from = repeated ? start + 1 : Math.max(start, 0)
            const ordered = [...items.slice(from), ...items.slice(0, from)]
            return ordered.find((item) => text(item).startsWith(search)) ?? null
        },
    }
}

type KeyEvent = {
    key: string
    target: EventTarget | null
    ctrlKey: boolean
    metaKey: boolean
    altKey: boolean
    preventDefault: () => void
    stopPropagation: () => void
}

/**
 * Every key inside an open menu. `close(returnFocus)` closes it; focus goes back to the
 * trigger only for Escape (and after choosing an item, which the item handles).
 */
export function menuKeydown(
    event: KeyEvent,
    menu: HTMLElement,
    typeahead: ReturnType<typeof createTypeahead>,
    close: (returnFocus: boolean) => void,
) {
    const items = menuItems(menu)
    const current = (event.target as HTMLElement).closest<HTMLElement>('[role^="menuitem"]')

    switch (event.key) {
        case 'Escape':
            // Stop it here, so a dialog around the menu doesn't close as well
            event.preventDefault()
            event.stopPropagation()
            close(true)
            return
        case 'Tab':
            // Focus moves on as usual; the menu just closes behind it
            close(false)
            return
        case 'Enter':
        case ' ':
            if (event.key === ' ' && typeahead.typing) break
            if (!current) return
            event.preventDefault()
            current.click()
            return
    }

    // Arrows, Home and End. With focus on the menu itself (no items yet focused), Down and Home
    // go to the first item, Up and End to the last
    const nav = current
        ? rovingTarget(items, current, event.key, 'vertical', menu)
        : ({ ArrowDown: items[0], Home: items[0], ArrowUp: items[items.length - 1], End: items[items.length - 1] } as Record<string, HTMLElement | undefined>)[event.key]
    if (nav) {
        event.preventDefault()
        nav.focus()
        return
    }

    // A printable character: typeahead
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        typeahead.find(event.key, items, current)?.focus()
    }
}

// Keys on the trigger that open the menu, and where focus lands. Enter and Space go through click
export function triggerKeyTarget(key: string): FocusTarget | null {
    if (key === 'ArrowDown') return 'first'
    if (key === 'ArrowUp') return 'last'
    return null
}

export const contains = (node: EventTarget | null, ...els: (HTMLElement | null)[]) =>
    node instanceof Node && els.some((el) => el?.contains(node))

/**
 * A press outside the trigger and the menu closes it. Focus is left where the user put it.
 * Returns the function that removes the listener.
 */
export function onPressOutside(els: () => (HTMLElement | null)[], close: () => void) {
    const handler = (event: PointerEvent | MouseEvent | TouchEvent) => {
        if (!contains(event.target, ...els())) close()
    }
    document.addEventListener('pointerdown', handler, true)
    return () => document.removeEventListener('pointerdown', handler, true)
}

export const isRtl = (el: Element) => getComputedStyle(el).direction === 'rtl'

/** True when the key event came from this menu's own items, not from a submenu inside it. */
export const isOwnEvent = (target: EventTarget | null, menu: HTMLElement) =>
    target instanceof Element && target.closest('[role="menu"]') === menu

/** The arrow that opens a submenu and the one that closes it: Right and Left, flipped in right-to-left pages. */
export const subKeys = (el: Element) => (isRtl(el) ? { open: 'ArrowLeft', close: 'ArrowRight' } : { open: 'ArrowRight', close: 'ArrowLeft' })

// The top-level items of a menubar (its triggers), not the items of its menus
export const menubarItems = (menubar: HTMLElement) => ownItems(menubar, '[role="menuitem"]', '[role="menu"], [role="menubar"]')

export type MenubarMove = 'next' | 'prev' | 'first' | 'last'

/** Left, Right, Home and End along a menubar (Left and Right flipped in right-to-left pages). */
export function menubarMove(key: string, menubar: HTMLElement): MenubarMove | null {
    const rtl = isRtl(menubar)
    if (key === (rtl ? 'ArrowLeft' : 'ArrowRight')) return 'next'
    if (key === (rtl ? 'ArrowRight' : 'ArrowLeft')) return 'prev'
    if (key === 'Home') return 'first'
    if (key === 'End') return 'last'
    return null
}

/**
 * Moves focus along a menubar, wrapping. With `open`, the menu of the new item opens too (moving
 * sideways while a menu is open keeps a menu open). Returns the item moved to.
 */
export function moveInMenubar(menubar: HTMLElement, from: HTMLElement | null, move: MenubarMove, open: boolean) {
    const items = menubarItems(menubar)
    if (items.length === 0) return null
    const index = from ? items.indexOf(from) : -1
    const last = items.length - 1
    const target = {
        next: items[index >= last ? 0 : index + 1],
        prev: items[index <= 0 ? last : index - 1],
        first: items[0],
        last: items[last],
    }[move]
    target.focus()
    if (open && target.getAttribute('aria-expanded') === 'false') target.click()
    return target
}
