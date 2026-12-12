import { Meter as MeterRoot, MeterLabel, MeterIndicator, MeterValue } from './Meter'

// Dot syntax in templates: <Meter.Label>
export const Meter = Object.assign(MeterRoot, {
    Label: MeterLabel,
    Indicator: MeterIndicator,
    Value: MeterValue,
})

export { MeterLabel, MeterIndicator, MeterValue }
export type { MeterLevel } from '../../components/Meter/range'
