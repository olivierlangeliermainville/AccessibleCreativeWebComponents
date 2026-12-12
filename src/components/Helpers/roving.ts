// Roving focus: arrow keys, Home and End inside a group of items (tabs, toggle groups).
// Framework-neutral, shared by the React and Vue builds.

export type Orientation = 'horizontal' | 'vertical'

/**
 * The items that belong to `container`: elements matching `selector` whose closest
 * `ownerSelector` is the container itself, so a nested group's items are left alone.
 */
export function ownItems(container: HTMLElement, selector: string, ownerSelector: string) {
    return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
        (item) => item.closest(ownerSelector) === container,
    )
}

// Natively disabled items are skipped. aria-disabled ones stay reachable on purpose.
export const enabled = (item: HTMLElement) => !(item as HTMLButtonElement).disabled

/**
 * The item to move to for `key`, or null for keys that aren't navigation. Left and Right
 * flip in right-to-left pages. `loop` wraps from the last item to the first and back.
 */
export function rovingTarget(
    items: HTMLElement[],
    current: HTMLElement,
    key: string,
    orientation: Orientation,
    container: HTMLElement,
    loop = true,
) {
    const index = items.indexOf(current)
    if (index === -1) return null

    const rtl = orientation === 'horizontal' && getComputedStyle(container).direction === 'rtl'
    const forward = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
    const last = items.length - 1

    switch (key) {
        case forward:
            return items[index === last ? (loop ? 0 : last) : index + 1]
        case back:
            return items[index === 0 ? (loop ? last : 0) : index - 1]
        case 'Home':
            return items[0]
        case 'End':
            return items[last]
        default:
            return null
    }
}
