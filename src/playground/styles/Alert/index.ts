import type { StyleDef } from '../types'
import { toastsStyle } from './Toasts'
import { errorBannerStyle } from './ErrorBanner'

// In the order they appear on the Alert page
export const alertStyles: StyleDef[] = [toastsStyle, errorBannerStyle]
