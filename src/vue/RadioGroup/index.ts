import { RadioGroup as RadioGroupRoot, RadioGroupLabel, RadioGroupItem } from './RadioGroup'

// Dot syntax in templates: <RadioGroup.Item>
export const RadioGroup = Object.assign(RadioGroupRoot, {
    Label: RadioGroupLabel,
    Item: RadioGroupItem,
})

export { RadioGroupLabel, RadioGroupItem }
