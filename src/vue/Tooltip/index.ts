import { Tooltip as TooltipRoot, TooltipTrigger, TooltipContent } from './Tooltip'

// Dot syntax in templates: <Tooltip.Trigger>, <Tooltip.Content>
export const Tooltip = Object.assign(TooltipRoot, {
    Trigger: TooltipTrigger,
    Content: TooltipContent,
})

export { TooltipTrigger, TooltipContent }
