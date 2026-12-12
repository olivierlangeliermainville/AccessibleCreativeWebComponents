import { useState } from 'react'
import { Meter } from '../../../../components/Meter'
import { small } from '../shared'

export function SignalBars() {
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
