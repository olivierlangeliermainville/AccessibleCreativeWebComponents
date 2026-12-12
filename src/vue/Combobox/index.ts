import { Combobox as ComboboxRoot, ComboboxLabel, ComboboxInput, ComboboxTrigger, ComboboxListbox, ComboboxOption, ComboboxEmpty } from './Combobox'

// Dot syntax in templates: <Combobox.Input>, <Combobox.Option>…
export const Combobox = Object.assign(ComboboxRoot, {
    Label: ComboboxLabel,
    Input: ComboboxInput,
    Trigger: ComboboxTrigger,
    Listbox: ComboboxListbox,
    Option: ComboboxOption,
    Empty: ComboboxEmpty,
})

export { ComboboxLabel, ComboboxInput, ComboboxTrigger, ComboboxListbox, ComboboxOption, ComboboxEmpty }
export { defaultFilter as comboboxFilter, type ComboboxFilter } from '../../components/Combobox/logic'
