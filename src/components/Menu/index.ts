import MenuRoot, {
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

// Dot notation: works in client components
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

// Named exports: work everywhere, including server components
export { MenuTrigger, MenuContent, MenuItem, MenuCheckboxItem, MenuRadioGroup, MenuRadioItem, MenuSub, MenuSubTrigger, MenuSeparator, Menubar }
export type {
    MenuProps,
    MenuItemProps,
    MenuCheckboxItemProps,
    MenuRadioGroupProps,
    MenuRadioItemProps,
    MenuSubTriggerProps,
    MenuSelectEvent,
} from './Menu'
