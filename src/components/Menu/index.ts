import MenuRoot, { MenuTrigger, MenuContent, MenuItem, MenuCheckboxItem, MenuSeparator } from './Menu'

// Dot notation: works in client components
export const Menu = Object.assign(MenuRoot, {
    Trigger: MenuTrigger,
    Content: MenuContent,
    Item: MenuItem,
    CheckboxItem: MenuCheckboxItem,
    Separator: MenuSeparator,
})

// Named exports: work everywhere, including server components
export { MenuTrigger, MenuContent, MenuItem, MenuCheckboxItem, MenuSeparator }
export type { MenuProps, MenuItemProps, MenuCheckboxItemProps, MenuSelectEvent } from './Menu'
