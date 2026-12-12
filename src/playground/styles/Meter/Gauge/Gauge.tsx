import { useState } from 'react'
import { Meter } from '../../../../components/Meter'
import { small } from '../shared'

export function Gauge() {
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
