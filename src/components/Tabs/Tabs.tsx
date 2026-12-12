"use client"
import { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { enabled, idPart, nextTab, ownTabs, type TabsActivation, type TabsOrientation } from './keyboard'

export type { TabsActivation, TabsOrientation }

type TabsContextValue = {
    selected: string | undefined
    select: (value: string) => void
    orientation: TabsOrientation
    activation: TabsActivation
    tabId: (value: string) => string
    panelId: (value: string) => string
    // Each Tab's element and value, so the root can find the first tab when nothing is chosen
    tabs: React.RefObject<Map<HTMLElement, string>>
    list: React.RefObject<HTMLDivElement | null>
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabs() {
    const context = useContext(TabsContext)
    if (!context) throw new Error('Tabs parts must be used inside <Tabs>')
    return context
}

type TabsProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'dir'> & {
    // Controlled
    value?: string
    // Uncontrolled starting tab. Without it, the first enabled tab is chosen once mounted
    defaultValue?: string
    onValueChange?: (value: string) => void
    orientation?: TabsOrientation
    // automatic: arrow keys also choose the tab. manual: arrow keys move focus, Enter or Space chooses
    activation?: TabsActivation
}

export default function Tabs({
    children,
    value,
    defaultValue,
    onValueChange,
    orientation = 'horizontal',
    activation = 'automatic',
    ...props
}: TabsProps) {
    const [ownValue, setOwnValue] = useState(defaultValue)
    const isControlled = value !== undefined
    const selected = isControlled ? value : ownValue

    const baseId = useId()
    const tabs = useRef(new Map<HTMLElement, string>())
    const list = useRef<HTMLDivElement | null>(null)

    const select = (next: string) => {
        if (next === selected) return
        if (!isControlled) setOwnValue(next)
        onValueChange?.(next)
    }

    // Nothing chosen: pick the first enabled tab, in the order they appear on the page
    useEffect(() => {
        if (selected !== undefined || !list.current) return
        const first = ownTabs(list.current).find(enabled)
        const firstValue = first && tabs.current.get(first)
        if (firstValue !== undefined) select(firstValue)
    })

    const context: TabsContextValue = {
        selected,
        select,
        orientation,
        activation,
        tabId: (v) => `${baseId}-tab-${idPart(v)}`,
        panelId: (v) => `${baseId}-panel-${idPart(v)}`,
        tabs,
        list,
    }

    return (
        <TabsContext.Provider value={context}>
            <div {...props}>{children}</div>
        </TabsContext.Provider>
    )
}

type ListProps = React.ComponentPropsWithoutRef<'div'>

// The row (or column) of tabs. Give it an aria-label or aria-labelledby.
export function TabsList({ children, onKeyDown, ...props }: ListProps) {
    const { orientation, activation, list } = useTabs()

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || !list.current) return

        const current = (event.target as HTMLElement).closest<HTMLElement>('[role="tab"]')
        if (!current) return

        const next = nextTab(list.current, current, event.key, orientation)
        if (!next) return

        event.preventDefault()
        next.focus()
        // Same as clicking it: your onClick runs, and preventDefault there still cancels
        if (activation === 'automatic') next.click()
    }

    return (
        <div {...props} ref={list} role="tablist" aria-orientation={orientation} onKeyDown={handleKeyDown}>
            {children}
        </div>
    )
}

type TabProps = Omit<React.ComponentPropsWithoutRef<'button'>, 'value'> & {
    value: string
}

// One tab. Only the chosen one is in the tab order; arrow keys reach the others.
export function TabsTab({ children, value, onClick, ...props }: TabProps) {
    const { selected, select, tabId, panelId, tabs } = useTabs()
    const isSelected = selected === value
    const ref = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        const el = ref.current
        const map = tabs.current
        if (!el) return
        map.set(el, value)
        return () => {
            map.delete(el)
        }
    }, [tabs, value])

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        // Call event.preventDefault() in your onClick to keep the current tab
        if (event.defaultPrevented) return
        select(value)
    }

    return (
        <button
            {...props}
            ref={ref}
            type="button"
            role="tab"
            id={tabId(value)}
            aria-selected={isSelected}
            aria-controls={panelId(value)}
            // Before a tab is chosen (server render), every tab stays reachable
            tabIndex={selected === undefined || isSelected ? 0 : -1}
            onClick={handleClick}
        >
            {children}
        </button>
    )
}

type PanelProps = React.ComponentPropsWithoutRef<'div'> & {
    value: string
}

// The content for one tab. Hidden panels stay in the DOM, so their state is kept.
export function TabsPanel({ children, value, ...props }: PanelProps) {
    const { selected, tabId, panelId } = useTabs()

    return (
        <div
            // Focusable, so keyboard users reach panels with no focusable content. Override with tabIndex={-1}
            tabIndex={0}
            {...props}
            id={panelId(value)}
            role="tabpanel"
            aria-labelledby={tabId(value)}
            hidden={selected !== value}
        >
            {children}
        </div>
    )
}
