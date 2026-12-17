import { createContext, useContext } from 'react'
import type { DismissReason } from './dismiss'

export const DismissContext = createContext<((reason?: DismissReason) => void) | null>(null)

// The alert's dismiss, for your own controls: const dismiss = useAlertDismiss(); dismiss()
export function useAlertDismiss() {
    const dismiss = useContext(DismissContext)
    if (!dismiss) throw new Error('useAlertDismiss must be used inside an <Alert>')
    return dismiss
}
