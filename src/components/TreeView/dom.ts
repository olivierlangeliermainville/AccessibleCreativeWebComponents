// Framework-neutral TreeView code, shared by the React and Vue builds
import { ownItems } from '../Helpers/roving'

// Every item of this tree, in document order (not those of a tree nested inside an item)
export const treeItems = (tree: HTMLElement) => ownItems(tree, '[role="treeitem"]', '[role="tree"]')

// Items a user can see: not inside a collapsed (hidden) group
export const visibleItems = (tree: HTMLElement) => treeItems(tree).filter((item) => !item.parentElement?.closest('[role="group"][hidden]'))

/** The item an event happened in. */
export const itemFrom = (target: EventTarget | null, tree: HTMLElement) => {
    const item = target instanceof Element ? target.closest<HTMLElement>('[role="treeitem"]') : null
    return item && item.closest('[role="tree"]') === tree ? item : null
}

export const parentItem = (item: HTMLElement) => item.parentElement?.closest<HTMLElement>('[role="treeitem"]') ?? null

const ownGroup = (item: HTMLElement) => Array.from(item.children).find((child) => child.getAttribute('role') === 'group') as HTMLElement | undefined

export const firstChild = (item: HTMLElement) => ownGroup(item)?.querySelector<HTMLElement>('[role="treeitem"]') ?? null

/** The items at the same level, under the same parent. */
export const siblings = (item: HTMLElement, tree: HTMLElement) => {
    const parent = parentItem(item)
    return treeItems(tree).filter((other) => parentItem(other) === parent)
}

/** An item's own name for typeahead: its label (aria-labelledby), else its text without its children. */
export function itemText(item: HTMLElement) {
    const explicit = item.getAttribute('data-text-value')
    if (explicit) return explicit.trim().toLowerCase()
    const labelId = item.getAttribute('aria-labelledby')
    const label = labelId ? item.ownerDocument.getElementById(labelId) : null
    if (label) return (label.textContent ?? '').trim().toLowerCase()
    const group = ownGroup(item)
    const text = Array.from(item.childNodes)
        .filter((node) => node !== group)
        .map((node) => node.textContent ?? '')
        .join('')
    return text.trim().toLowerCase()
}

export const valueOf = (item: HTMLElement | null) => item?.getAttribute('data-value') ?? null
export const isExpandable = (item: HTMLElement) => item.hasAttribute('aria-expanded')
export const isExpanded = (item: HTMLElement) => item.getAttribute('aria-expanded') === 'true'
export const isDisabled = (item: HTMLElement) => item.getAttribute('aria-disabled') === 'true'

export type TreeAction =
    | { type: 'focus'; item: HTMLElement }
    | { type: 'expand'; item: HTMLElement }
    | { type: 'collapse'; item: HTMLElement }
    | { type: 'expandSiblings'; items: HTMLElement[] }
    | { type: 'activate'; item: HTMLElement; toggle: boolean }
    | null

/** What a key on a focused item does (APG tree view). Left and Right flip in right-to-left pages. */
export function treeKeyAction(key: string, item: HTMLElement, tree: HTMLElement): TreeAction {
    const rtl = getComputedStyle(tree).direction === 'rtl'
    const items = visibleItems(tree)
    const index = items.indexOf(item)
    const inward = rtl ? 'ArrowLeft' : 'ArrowRight'
    const outward = rtl ? 'ArrowRight' : 'ArrowLeft'

    switch (key) {
        case 'ArrowDown':
            return index < items.length - 1 ? { type: 'focus', item: items[index + 1] } : null
        case 'ArrowUp':
            return index > 0 ? { type: 'focus', item: items[index - 1] } : null
        case 'Home':
            return { type: 'focus', item: items[0] }
        case 'End':
            return { type: 'focus', item: items[items.length - 1] }
        case inward: {
            if (!isExpandable(item)) return null
            if (!isExpanded(item)) return { type: 'expand', item }
            const child = firstChild(item)
            return child ? { type: 'focus', item: child } : null
        }
        case outward: {
            if (isExpanded(item)) return { type: 'collapse', item }
            const parent = parentItem(item)
            return parent && parent.closest('[role="tree"]') === tree ? { type: 'focus', item: parent } : null
        }
        case '*':
            return { type: 'expandSiblings', items: siblings(item, tree).filter((sibling) => isExpandable(sibling) && !isExpanded(sibling)) }
        case 'Enter':
            return { type: 'activate', item, toggle: true }
        case ' ':
            return { type: 'activate', item, toggle: false }
        default:
            return null
    }
}

// Bundlers replace process.env.NODE_ENV at build time
declare const process: { env: { NODE_ENV?: string } }

export function warnIfUnnamed(tree: HTMLElement | null) {
    try {
        if (process.env.NODE_ENV === 'production') return
    } catch {
        return
    }
    if (tree && !tree.getAttribute('aria-label')?.trim() && !tree.getAttribute('aria-labelledby')) {
        console.warn('TreeView has no accessible name. Add aria-label or aria-labelledby ("Files", "Table of contents").')
    }
}
