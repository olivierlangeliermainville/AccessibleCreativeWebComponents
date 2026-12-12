// Framework-neutral Menu code, shared by the React and Vue builds
import { ownItems, rovingTarget } from '../Helpers/roving'

export type FocusTarget = 'first' | 'last' | 'menu'

// This menu's items only (menuitem, menuitemcheckbox, menuitemradio). Disabled ones count:
// in a menu they stay focusable, so users can find them
export const menuItems = (menu: HTMLElement) =>
    ownItems(menu, '[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]', '[role="menu"]')

// What typeahead matches against: data-text-value when given (items with icons), else the text
const textOf = (item: HTMLElement) => (item.getAttribute('data-text-value') ?? item.textContent ?? '').trim().toLowerCase()

export function focusItem(menu: HTMLElement, where: FocusTarget) {
    const items = menuItems(menu)
    const target = where === 'menu' ? null : where === 'first' ? items[0] : items[items.length - 1]
    ;(target ?? menu).focus()
}

/**
 * Type to jump: letters typed within half a second build a search ("de" finds "Delete" before
 * "Download" when both start with d). Pressing the same letter again cycles through its matches.
 */
export function createTypeahead(timeout = 500) {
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
            return ordered.find((item) => textOf(item).startsWith(search)) ?? null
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
