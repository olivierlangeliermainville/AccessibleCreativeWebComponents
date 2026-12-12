// Framework-neutral Meter math, shared by the React and Vue builds

export type MeterLevel = 'optimum' | 'suboptimum' | 'poor'

export type MeterRange = {
    value: number
    min: number
    max: number
    // Below `low` is the low region, above `high` the high region (like the native <meter>)
    low?: number
    high?: number
    // Where the best value lies; decides which region is good
    optimum?: number
}

export const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max)

export function percent({ value, min, max }: MeterRange) {
    if (max <= min) return 0
    return ((clamp(value, min, max) - min) / (max - min)) * 100
}

/**
 * The same rule as the native <meter>: the region holding `optimum` is good, the one next to it is
 * not so good, the far one is poor. Undefined when neither low nor high is given.
 */
export function level({ value, min, max, low, high, optimum }: MeterRange): MeterLevel | undefined {
    if (low === undefined && high === undefined) return undefined
    const v = clamp(value, min, max)
    const lo = clamp(low ?? min, min, max)
    const hi = clamp(high ?? max, lo, max)
    const best = clamp(optimum ?? (min + max) / 2, min, max)
    const region = (n: number) => (n < lo ? 0 : n > hi ? 2 : 1)
    const distance = Math.abs(region(v) - region(best))
    return distance === 0 ? 'optimum' : distance === 1 ? 'suboptimum' : 'poor'
}
