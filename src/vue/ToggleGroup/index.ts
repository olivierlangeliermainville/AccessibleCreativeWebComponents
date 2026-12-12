import { ToggleGroup as ToggleGroupRoot, ToggleGroupItem } from './ToggleGroup'

// Dot syntax in templates: <ToggleGroup.Item>
export const ToggleGroup = Object.assign(ToggleGroupRoot, {
    Item: ToggleGroupItem,
})

export { ToggleGroupItem }
export type { ToggleGroupType, ToggleGroupOrientation } from './ToggleGroup'
