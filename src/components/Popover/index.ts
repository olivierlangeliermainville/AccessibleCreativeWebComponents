import PopoverRoot, { PopoverTrigger, PopoverContent, PopoverTitle, PopoverClose } from './Popover'

// Dot notation: works in client components
export const Popover = Object.assign(PopoverRoot, {
    Trigger: PopoverTrigger,
    Content: PopoverContent,
    Title: PopoverTitle,
    Close: PopoverClose,
})

// Named exports: work everywhere, including server components
export { PopoverTrigger, PopoverContent, PopoverTitle, PopoverClose }
export type { PopoverProps } from './Popover'
