import { Tabs as TabsRoot, TabsList, TabsTab, TabsPanel } from './Tabs'

// Dot syntax in templates: <Tabs.List>, <Tabs.Tab>, <Tabs.Panel>
export const Tabs = Object.assign(TabsRoot, {
    List: TabsList,
    Tab: TabsTab,
    Panel: TabsPanel,
})

export { TabsList, TabsTab, TabsPanel }
export type { TabsOrientation, TabsActivation } from './Tabs'
