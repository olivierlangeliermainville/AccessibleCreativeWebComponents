import MeterRoot, { MeterLabel, MeterIndicator, MeterValue } from './Meter'

// Dot notation: works in client components
export const Meter = Object.assign(MeterRoot, {
    Label: MeterLabel,
    Indicator: MeterIndicator,
    Value: MeterValue,
})

// Named exports: work everywhere, including server components
export { MeterLabel, MeterIndicator, MeterValue }
export type { MeterProps } from './Meter'
export type { MeterLevel } from './range'
