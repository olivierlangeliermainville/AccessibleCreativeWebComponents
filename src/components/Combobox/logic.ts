// Framework-neutral Combobox logic, shared by the React and Vue builds

export type ComboboxFilter = (text: string, query: string) => boolean

/** The default filter: the option's text contains what was typed, ignoring case and accents. */
export const defaultFilter: ComboboxFilter = (text, query) => normalize(text).includes(normalize(query.trim()))

const normalize = (text: string) =>
    text
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()

// Options the keyboard can reach: shown and not disabled
export const reachableOptions = (listbox: HTMLElement | null) =>
    listbox
        ? Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]')).filter(
              (option) => !option.hidden && option.getAttribute('aria-disabled') !== 'true',
          )
        : []

export type ActiveMove = 'next' | 'prev' | 'first' | 'last'

/** The option id to highlight after a move, wrapping at the ends. Null when nothing can be reached. */
export function moveActive(listbox: HTMLElement | null, activeId: string | null, move: ActiveMove) {
    const options = reachableOptions(listbox)
    if (options.length === 0) return null
    const index = options.findIndex((option) => option.id === activeId)
    const last = options.length - 1
    const target = {
        next: index === -1 || index === last ? options[0] : options[index + 1],
        prev: index <= 0 ? options[last] : options[index - 1],
        first: options[0],
        last: options[last],
    }[move]
    return target.id
}

/** The option to highlight on opening: the chosen one when it's shown, else the first or last. */
export function initialActive(listbox: HTMLElement | null, selectedValue: string | null, move: 'first' | 'last') {
    const chosen = reachableOptions(listbox).find((option) => selectedValue !== null && option.getAttribute('data-value') === selectedValue)
    return chosen ? chosen.id : moveActive(listbox, null, move)
}

/** The value of the option with this id. */
export const valueOf = (listbox: HTMLElement | null, id: string | null) =>
    (id && listbox && Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]')).find((el) => el.id === id)?.getAttribute('data-value')) || null

export function scrollIntoView(listbox: HTMLElement | null, id: string | null) {
    if (!listbox || !id) return
    const option = Array.from(listbox.querySelectorAll<HTMLElement>('[role="option"]')).find((el) => el.id === id)
    option?.scrollIntoView?.({ block: 'nearest' })
}

export type ComboboxKeyAction =
    | { type: 'open'; highlight: 'first' | 'last' | null }
    | { type: 'move'; move: ActiveMove }
    | { type: 'select' }
    | { type: 'close' }
    | { type: 'clear' }
    | null

/**
 * What a key in the input does (APG combobox with list autocomplete and manual selection).
 * Home, End and Left/Right stay with the text field.
 */
export function inputKeyAction(event: { key: string; altKey: boolean }, open: boolean, hasActive: boolean): ComboboxKeyAction {
    switch (event.key) {
        case 'ArrowDown':
            if (!open) return { type: 'open', highlight: event.altKey ? null : 'first' }
            return { type: 'move', move: 'next' }
        case 'ArrowUp':
            if (!open) return { type: 'open', highlight: event.altKey ? null : 'last' }
            if (event.altKey) return { type: 'close' }
            return { type: 'move', move: 'prev' }
        case 'Enter':
            return open && hasActive ? { type: 'select' } : null
        case 'Escape':
            return open ? { type: 'close' } : { type: 'clear' }
        default:
            return null
    }
}

// Bundlers replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

export function isDev() {
    try {
        return process.env.NODE_ENV !== 'production'
    } catch {
        return false
    }
}
