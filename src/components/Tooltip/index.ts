import TooltipRoot, { TooltipTrigger, TooltipContent } from './Tooltip'

// Dot notation: works in client components
export const Tooltip = Object.assign(TooltipRoot, {
    Trigger: TooltipTrigger,
    Content: TooltipContent,
})

// Named exports: work everywhere, including server components
export { TooltipTrigger, TooltipContent }
export type { TooltipProps } from './Tooltip'
