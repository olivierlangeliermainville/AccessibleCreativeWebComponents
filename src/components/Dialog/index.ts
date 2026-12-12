import DialogRoot, { DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from './Dialog'

// Dot notation: works in client components
export const Dialog = Object.assign(DialogRoot, {
    Trigger: DialogTrigger,
    Content: DialogContent,
    Title: DialogTitle,
    Description: DialogDescription,
    Close: DialogClose,
})

// Named exports: work everywhere, including server components
export { DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose }
export type { DialogProps, DialogContentProps } from './Dialog'
