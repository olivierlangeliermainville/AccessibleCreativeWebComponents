import ComboboxRoot, { ComboboxLabel, ComboboxInput, ComboboxTrigger, ComboboxListbox, ComboboxOption, ComboboxEmpty } from './Combobox'

// Dot notation: works in client components
export const Combobox = Object.assign(ComboboxRoot, {
    Label: ComboboxLabel,
    Input: ComboboxInput,
    Trigger: ComboboxTrigger,
    Listbox: ComboboxListbox,
    Option: ComboboxOption,
    Empty: ComboboxEmpty,
})

// Named exports: work everywhere, including server components
export { ComboboxLabel, ComboboxInput, ComboboxTrigger, ComboboxListbox, ComboboxOption, ComboboxEmpty }
export { defaultFilter as comboboxFilter, type ComboboxFilter } from './logic'
export type { ComboboxProps, ComboboxOptionProps } from './Combobox'
