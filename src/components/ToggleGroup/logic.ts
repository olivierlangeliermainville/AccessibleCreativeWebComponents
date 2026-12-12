// Framework-neutral ToggleGroup code, shared by the React and Vue builds
import { enabled, ownItems } from '../Helpers/roving'

export type ToggleGroupType = 'single' | 'multiple'

export const ROOT_ATTR = 'data-toggle-group'
export const ITEM_ATTR = 'data-toggle-group-item'

// This group's items only, so a group nested inside an item's content is left alone
export const ownGroupItems = (root: HTMLElement) => ownItems(root, `[${ITEM_ATTR}]`, `[${ROOT_ATTR}]`)

// single: a string or null. multiple: an array. Both are handled as a list inside.
export function toList(value: string | string[] | null | undefined): string[] {
    if (value === null || value === undefined) return []
    return Array.isArray(value) ? value : [value]
}

/**
 * The new list after an item is pressed or released, or null when nothing changes
 * (releasing the only pressed item of a single group that can't be empty).
 */
export function nextList(type: ToggleGroupType, current: string[], item: string, pressed: boolean, allowEmpty: boolean) {
    if (type === 'single') {
        if (pressed) return current[0] === item ? null : [item]
        return allowEmpty ? [] : null
    }
    if (pressed) return current.includes(item) ? null : [...current, item]
    return current.includes(item) ? current.filter((v) => v !== item) : null
}

// The list as the value the user gets back: a string or null for single, an array for multiple
export const fromList = (type: ToggleGroupType, list: string[]) => (type === 'single' ? (list[0] ?? null) : list)

/**
 * The item that Tab lands on (roving tabindex). Keeps the current one while it's still there
 * and enabled, else the first pressed item, else the first enabled one.
 */
export function pickTabStop(
    root: HTMLElement,
    valueOf: (el: HTMLElement) => string | undefined,
    pressed: string[],
    current: string | null,
) {
    const values = ownGroupItems(root)
        .filter(enabled)
        .map(valueOf)
        .filter((v): v is string => v !== undefined)
    if (current !== null && values.includes(current)) return current
    return values.find((v) => pressed.includes(v)) ?? values[0] ?? null
}
