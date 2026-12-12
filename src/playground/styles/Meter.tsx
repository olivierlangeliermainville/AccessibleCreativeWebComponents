import { useState } from 'react'
import { Meter } from '../../components/Meter'
import { ring, type StyleDef } from './types'

const small = `cursor-pointer rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20 ${ring}`

function Gauge() {
    const [cpu, setCpu] = useState(35)
    return (
        <div className="flex flex-wrap items-center gap-8">
            {/* --meter-percent is registered with @property, so it can transition */}
            <Meter
                value={cpu}
                low={60}
                high={85}
                optimum={0}
                valueText={`${cpu}% busy`}
                className="group grid size-40 place-items-center rounded-full transition-[--meter-percent] duration-700 ease-out motion-reduce:transition-none [--gauge:var(--color-emerald-400)] data-[level=suboptimum]:[--gauge:var(--color-amber-400)] data-[level=poor]:[--gauge:var(--color-rose-500)]"
                style={{ background: 'conic-gradient(var(--gauge) var(--meter-percent), rgb(255 255 255 / 0.1) 0)' }}
            >
                <div className="grid size-32 place-items-center rounded-full bg-neutral-950 text-center">
                    <div>
                        <Meter.Value className="block text-3xl font-semibold tabular-nums">{({ percent }) => `${percent}%`}</Meter.Value>
                        <Meter.Label className="text-sm text-neutral-400">CPU</Meter.Label>
                    </div>
                </div>
            </Meter>
            <div className="flex gap-2">
                <button type="button" className={small} onClick={() => setCpu((n) => Math.max(0, n - 15))}>
                    Less load
                </button>
                <button type="button" className={small} onClick={() => setCpu((n) => Math.min(100, n + 15))}>
                    More load
                </button>
            </div>
        </div>
    )
}

function Segments() {
    const [bars, setBars] = useState(3)
    return (
        <div className="space-y-4">
            <Meter value={bars} max={5} low={2} high={3} optimum={5} valueText={`${bars} of 5 bars`} className="group inline-flex items-end gap-4">
                <div aria-hidden="true" className="flex items-end gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <span
                            key={n}
                            style={{ height: `${n * 8}px` }}
                            className={`w-2.5 rounded-sm transition-colors duration-300 ${
                                n <= bars
                                    ? 'bg-emerald-400 group-data-[level=suboptimum]:bg-amber-400 group-data-[level=poor]:bg-rose-500'
                                    : 'bg-white/15'
                            }`}
                        />
                    ))}
                </div>
                <div className="text-sm">
                    <Meter.Label className="block font-medium">Signal</Meter.Label>
                    <Meter.Value className="text-neutral-400" />
                </div>
            </Meter>
            <div className="flex gap-2">
                <button type="button" className={small} onClick={() => setBars((n) => (n === 0 ? 5 : n - 1))}>
                    Walk away
                </button>
                <button type="button" className={small} onClick={() => setBars((n) => (n === 5 ? 0 : n + 1))}>
                    Move closer
                </button>
            </div>
        </div>
    )
}

export const meterStyles: StyleDef[] = [
    {
        slug: 'gauge',
        name: 'Ring gauge',
        kind: 'motion',
        summary: 'A circular gauge that sweeps to its new value and changes colour as it gets busy.',
        technique: [
            'Meter sets --meter-percent; a conic-gradient draws the ring from it.',
            'The variable is registered with @property in CSS, which is what lets it transition.',
            'data-level (optimum, suboptimum, poor) picks the colour, from low, high and optimum.',
        ],
        Demo: Gauge,
    },
    {
        slug: 'signal-bars',
        name: 'Signal bars',
        kind: 'look',
        summary: 'Five bars, as on a phone. The number of lit bars is the value.',
        technique: [
            'The bars are hidden from screen readers; the meter itself says “3 of 5 bars” through valueText.',
            'Colour follows data-level, and the bar count and text carry the meaning without it.',
        ],
        Demo: Segments,
    },
]
