import TabsRoot, { TabsList, TabsTab, TabsPanel } from './Tabs'

// Dot notation: works in client components
export const Tabs = Object.assign(TabsRoot, {
    List: TabsList,
    Tab: TabsTab,
    Panel: TabsPanel,
})

// Named exports: work everywhere, including server components
export { TabsList, TabsTab, TabsPanel }
export type { TabsOrientation, TabsActivation } from './Tabs'
