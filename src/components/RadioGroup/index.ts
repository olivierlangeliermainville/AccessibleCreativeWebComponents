import RadioGroupRoot, { RadioGroupLabel, RadioGroupItem } from './RadioGroup'

// Dot notation: works in client components
export const RadioGroup = Object.assign(RadioGroupRoot, {
    Label: RadioGroupLabel,
    Item: RadioGroupItem,
})

// Named exports: work everywhere, including server components
export { RadioGroupLabel, RadioGroupItem }
export type { RadioGroupProps, RadioGroupItemProps } from './RadioGroup'
