import { Popover as PopoverRoot, PopoverTrigger, PopoverContent, PopoverTitle, PopoverClose } from './Popover'

// Dot syntax in templates: <Popover.Trigger>, <Popover.Content>, <Popover.Title>, <Popover.Close>
export const Popover = Object.assign(PopoverRoot, {
    Trigger: PopoverTrigger,
    Content: PopoverContent,
    Title: PopoverTitle,
    Close: PopoverClose,
})

export { PopoverTrigger, PopoverContent, PopoverTitle, PopoverClose }
