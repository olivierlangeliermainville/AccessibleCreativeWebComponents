"use client"
import { createContext, useContext, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createTypeahead } from '../Menu/dom'
import { isDisabled, isExpandable, itemFrom, itemText, treeKeyAction, valueOf, visibleItems, warnIfUnnamed } from './dom'

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect

type TreeContextValue = {
    selected: string | null
    expanded: string[]
    // The item with the tab stop
    activeValue: string | null
    // The item with focus, and whether it came from the keyboard
    focusedValue: string | null
    focusVisible: boolean
}

const TreeContext = createContext<TreeContextValue | null>(null)

type ItemContextValue = {
    value: string
    level: number
    labelId: string
    expanded: boolean
    selected: boolean
    focused: boolean
    focusVisible: boolean
    disabled: boolean
    setHasLabel: (has: boolean) => void
    setHasGroup: (has: boolean) => void
}

const ItemContext = createContext<ItemContextValue | null>(null)

function useTree(part: string) {
    const context = useContext(TreeContext)
    if (!context) throw new Error(`TreeView.${part} must be used inside <TreeView>`)
    return context
}

function useItem(part: string) {
    const context = useContext(ItemContext)
    if (!context) throw new Error(`TreeView.${part} must be used inside <TreeView.Item>`)
    return context
}

const matchesFocusVisible = (el: Element) => {
    try {
        return el.matches(':focus-visible')
    } catch {
        return true
    }
}

export type TreeViewProps = React.ComponentPropsWithoutRef<'div'> & {
    // The chosen item's value. Controlled
    selected?: string | null
    // Uncontrolled starting value
    defaultSelected?: string | null
    onSelectedChange?: (value: string) => void
    // The open items' values. Controlled
    expanded?: string[]
    defaultExpanded?: string[]
    onExpandedChange?: (expanded: string[]) => void
}

// A hierarchy to browse (files, a table of contents). One tab stop; arrows move, Right opens or
// goes into an item, Left closes or goes up, Home/End jump, letters jump, * opens every sibling.
// Enter and Space choose; Enter and a click also open or close an item with children.
export default function TreeView({
    selected,
    defaultSelected = null,
    onSelectedChange,
    expanded,
    defaultExpanded = [],
    onExpandedChange,
    children,
    onKeyDown,
    onClick,
    onFocus,
    onBlur,
    ...props
}: TreeViewProps) {
    const [ownSelected, setOwnSelected] = useState(defaultSelected)
    const [ownExpanded, setOwnExpanded] = useState(defaultExpanded)
    const [activeValue, setActiveValue] = useState<string | null>(null)
    const [focused, setFocused] = useState<{ value: string; visible: boolean } | null>(null)
    const currentSelected = selected !== undefined ? selected : ownSelected
    const currentExpanded = expanded !== undefined ? expanded : ownExpanded
    const tree = useRef<HTMLDivElement | null>(null)
    const typeahead = useRef(createTypeahead(500, itemText))

    const select = (value: string) => {
        if (value === currentSelected) return
        if (selected === undefined) setOwnSelected(value)
        onSelectedChange?.(value)
    }
    const setExpanded = (values: string[], open: boolean) => {
        const next = open ? [...currentExpanded, ...values.filter((v) => !currentExpanded.includes(v))] : currentExpanded.filter((v) => !values.includes(v))
        if (next.length === currentExpanded.length) return
        if (expanded === undefined) setOwnExpanded(next)
        onExpandedChange?.(next)
    }

    // The tab stop starts on the chosen item when it can be seen, else on the first item
    useIsomorphicLayoutEffect(() => {
        if (activeValue !== null || !tree.current) return
        const items = visibleItems(tree.current)
        const start = items.find((item) => valueOf(item) === currentSelected) ?? items[0]
        if (start) setActiveValue(valueOf(start))
    }, [activeValue, currentSelected])
    useEffect(() => warnIfUnnamed(tree.current), [])

    const activate = (item: HTMLElement, toggle: boolean) => {
        const value = valueOf(item)
        if (value === null || isDisabled(item)) return
        select(value)
        if (toggle && isExpandable(item)) setExpanded([value], !currentExpanded.includes(value))
    }

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        const item = itemFrom(event.target, event.currentTarget)
        if (event.defaultPrevented || !item) return
        const action = treeKeyAction(event.key, item, event.currentTarget)
        if (!action) {
            // A printable character: jump to the next item starting with it
            if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                event.preventDefault()
                typeahead.current.find(event.key, visibleItems(event.currentTarget), item)?.focus()
            }
            return
        }
        event.preventDefault()
        if (action.type === 'focus') action.item.focus()
        else if (action.type === 'expand' || action.type === 'collapse') setExpanded([valueOf(action.item)!], action.type === 'expand')
        else if (action.type === 'expandSiblings') setExpanded(action.items.map((i) => valueOf(i)!), true)
        else activate(action.item, action.toggle)
    }

    return (
        <TreeContext.Provider
            value={{
                selected: currentSelected,
                expanded: currentExpanded,
                activeValue,
                focusedValue: focused?.value ?? null,
                focusVisible: focused?.visible ?? false,
            }}
        >
            <div
                {...props}
                ref={tree}
                role="tree"
                onKeyDown={handleKeyDown}
                onClick={(event) => {
                    onClick?.(event)
                    const item = itemFrom(event.target, event.currentTarget)
                    // preventDefault in an item's onClick keeps it from being chosen or toggled
                    if (event.defaultPrevented || !item) return
                    item.focus()
                    activate(item, true)
                }}
                onFocus={(event) => {
                    onFocus?.(event)
                    const item = itemFrom(event.target, event.currentTarget)
                    const value = valueOf(item)
                    if (!item || value === null) return
                    setActiveValue(value)
                    setFocused({ value, visible: matchesFocusVisible(item) })
                }}
                onBlur={(event) => {
                    onBlur?.(event)
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(null)
                }}
            >
                {children}
            </div>
        </TreeContext.Provider>
    )
}

export type TreeViewItemProps = React.ComponentPropsWithoutRef<'div'> & {
    value: string
    // Can be focused but not chosen
    disabled?: boolean
    // What typeahead matches, when the label isn't plain text
    textValue?: string
}

// One node. Put a TreeView.ItemLabel and, for a node with children, a TreeView.Group inside.
// A leaf can hold its text directly.
export function TreeViewItem({ value, disabled = false, textValue, children, style, ...props }: TreeViewItemProps) {
    const tree = useTree('Item')
    const parent = useContext(ItemContext)
    const [hasLabel, setHasLabel] = useState(false)
    const [hasGroup, setHasGroup] = useState(false)
    const labelId = useId()
    const level = (parent?.level ?? 0) + 1
    const isExpanded = tree.expanded.includes(value)
    const isSelected = tree.selected === value
    const focused = tree.focusedValue === value

    const state = { expanded: hasGroup && isExpanded, selected: isSelected, focused, focusVisible: focused && tree.focusVisible, disabled }

    return (
        <ItemContext.Provider value={{ value, level, labelId, setHasLabel, setHasGroup, ...state }}>
            <div
                {...props}
                role="treeitem"
                tabIndex={tree.activeValue === value ? 0 : -1}
                aria-labelledby={hasLabel ? labelId : undefined}
                aria-level={level}
                aria-expanded={hasGroup ? isExpanded : undefined}
                aria-selected={isSelected || undefined}
                aria-disabled={disabled || undefined}
                data-value={value}
                data-text-value={textValue}
                data-expanded={state.expanded ? '' : undefined}
                data-selected={isSelected ? '' : undefined}
                data-disabled={disabled ? '' : undefined}
                style={{ ['--tree-level' as string]: level, ...style }}
            >
                {children}
            </div>
        </ItemContext.Provider>
    )
}

// The item's visible row and its name. Gets the item's state as data attributes (data-focused,
// data-focus-visible, data-selected, data-expanded, data-disabled), because the item element also
// wraps its children: style the row here, indented with var(--tree-level)
export function TreeViewItemLabel({ children, ...props }: React.ComponentPropsWithoutRef<'span'>) {
    const item = useItem('ItemLabel')
    const { setHasLabel } = item
    useIsomorphicLayoutEffect(() => {
        setHasLabel(true)
        return () => setHasLabel(false)
    }, [setHasLabel])
    return (
        <span
            {...props}
            id={item.labelId}
            data-focused={item.focused ? '' : undefined}
            data-focus-visible={item.focusVisible ? '' : undefined}
            data-selected={item.selected ? '' : undefined}
            data-expanded={item.expanded ? '' : undefined}
            data-disabled={item.disabled ? '' : undefined}
        >
            {children}
        </span>
    )
}

// The children of an item. Hidden while the item is closed, but kept in the page
export function TreeViewGroup({ children, ...props }: React.ComponentPropsWithoutRef<'div'>) {
    const item = useItem('Group')
    const { setHasGroup } = item
    useIsomorphicLayoutEffect(() => {
        setHasGroup(true)
        return () => setHasGroup(false)
    }, [setHasGroup])
    return (
        <div {...props} role="group" hidden={!item.expanded}>
            {children}
        </div>
    )
}
