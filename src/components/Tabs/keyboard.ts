// Framework-neutral Tabs code, shared by the React and Vue builds
import { enabled, ownItems, rovingTarget, type Orientation } from '../Helpers/roving'

export { enabled }
export type TabsOrientation = Orientation
export type TabsActivation = 'automatic' | 'manual'

// Ids are built from the value, so it's cleaned into something safe for an id attribute
export const idPart = (value: string) => value.replace(/[^\w-]/g, '_')

// The tabs of this list only, so tabs nested inside a panel are left alone
export const ownTabs = (list: HTMLElement) => ownItems(list, '[role="tab"]', '[role="tablist"]')

/**
 * Arrow keys, Home and End inside a tablist. Returns the tab to move to, or null for keys it
 * doesn't handle.
 */
export function nextTab(list: HTMLElement, current: HTMLElement, key: string, orientation: TabsOrientation) {
    return rovingTarget(ownTabs(list).filter(enabled), current, key, orientation, list)
}
