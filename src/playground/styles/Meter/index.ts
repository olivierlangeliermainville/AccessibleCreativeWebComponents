import type { StyleDef } from '../types'
import { gaugeStyle } from './Gauge'
import { signalBarsStyle } from './SignalBars'

// In the order they appear on the Meter page
export const meterStyles: StyleDef[] = [gaugeStyle, signalBarsStyle]
