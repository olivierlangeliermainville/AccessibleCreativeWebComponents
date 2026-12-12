import ToggleGroupRoot, { ToggleGroupItem } from './ToggleGroup'

// Dot notation: works in client components
export const ToggleGroup = Object.assign(ToggleGroupRoot, {
    Item: ToggleGroupItem,
})

// Named exports: work everywhere, including server components
export { ToggleGroupItem }
export type { ToggleGroupProps, ToggleGroupItemProps, ToggleGroupType, ToggleGroupOrientation } from './ToggleGroup'
