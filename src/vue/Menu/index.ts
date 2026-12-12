import {
    Menu as MenuRoot,
    MenuTrigger,
    MenuContent,
    MenuItem,
    MenuCheckboxItem,
    MenuRadioGroup,
    MenuRadioItem,
    MenuSub,
    MenuSubTrigger,
    MenuSeparator,
    Menubar,
} from './Menu'

// Dot syntax in templates: <Menu.Trigger>, <Menu.Content>, <Menu.Item>…
export const Menu = Object.assign(MenuRoot, {
    Trigger: MenuTrigger,
    Content: MenuContent,
    Item: MenuItem,
    CheckboxItem: MenuCheckboxItem,
    RadioGroup: MenuRadioGroup,
    RadioItem: MenuRadioItem,
    Sub: MenuSub,
    SubTrigger: MenuSubTrigger,
    Separator: MenuSeparator,
})

export { MenuTrigger, MenuContent, MenuItem, MenuCheckboxItem, MenuRadioGroup, MenuRadioItem, MenuSub, MenuSubTrigger, MenuSeparator, Menubar }
