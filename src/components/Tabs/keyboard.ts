// Framework-neutral Tabs code, shared by the React and Vue builds

export type TabsOrientation = 'horizontal' | 'vertical'
export type TabsActivation = 'automatic' | 'manual'

// Ids are built from the value, so it's cleaned into something safe for an id attribute
export const idPart = (value: string) => value.replace(/[^\w-]/g, '_')

// The tabs of this list only, so tabs nested inside a panel are left alone
export function ownTabs(list: HTMLElement) {
    return Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]')).filter(
        (tab) => tab.closest('[role="tablist"]') === list,
    )
}

export const enabled = (tab: HTMLElement) => !(tab as HTMLButtonElement).disabled

/**
 * Arrow keys, Home and End inside a tablist. Returns the tab to move to, or null for keys it
 * doesn't handle. Shared with the Vue build.
 */
export function nextTab(list: HTMLElement, current: HTMLElement, key: string, orientation: TabsOrientation) {
    const tabs = ownTabs(list).filter(enabled)
    const index = tabs.indexOf(current)
    if (index === -1) return null

    const rtl = orientation === 'horizontal' && getComputedStyle(list).direction === 'rtl'
    const forward = orientation === 'vertical' ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
    const back = orientation === 'vertical' ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'

    switch (key) {
        case forward:
            return tabs[(index + 1) % tabs.length]
        case back:
            return tabs[(index - 1 + tabs.length) % tabs.length]
        case 'Home':
            return tabs[0]
        case 'End':
            return tabs[tabs.length - 1]
        default:
            return null
    }
}
