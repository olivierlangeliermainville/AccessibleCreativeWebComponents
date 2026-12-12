import { Menu as MenuRoot, MenuTrigger, MenuContent, MenuItem, MenuCheckboxItem, MenuSeparator } from './Menu'

// Dot syntax in templates: <Menu.Trigger>, <Menu.Content>, <Menu.Item>…
export const Menu = Object.assign(MenuRoot, {
    Trigger: MenuTrigger,
    Content: MenuContent,
    Item: MenuItem,
    CheckboxItem: MenuCheckboxItem,
    Separator: MenuSeparator,
})

export { MenuTrigger, MenuContent, MenuItem, MenuCheckboxItem, MenuSeparator }
