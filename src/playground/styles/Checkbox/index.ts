import type { StyleDef } from '../types'
import { drawnTickStyle } from './DrawnTick'
import { checklistStyle } from './Checklist'

// In the order they appear on the Checkbox page
export const checkboxStyles: StyleDef[] = [drawnTickStyle, checklistStyle]
