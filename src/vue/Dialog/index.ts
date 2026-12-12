import { Dialog as DialogRoot, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from './Dialog'

// Dot syntax in templates: <Dialog.Trigger>, <Dialog.Content>, <Dialog.Title>…
export const Dialog = Object.assign(DialogRoot, {
    Trigger: DialogTrigger,
    Content: DialogContent,
    Title: DialogTitle,
    Description: DialogDescription,
    Close: DialogClose,
})

export { DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose }
