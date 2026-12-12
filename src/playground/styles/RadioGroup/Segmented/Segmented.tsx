import { useState } from 'react'
import { RadioGroup } from '../../../../components/RadioGroup'

export function Segmented() {
    const [period, setPeriod] = useState<string | null>('month')
    const options = [
        { value: 'week', label: 'Week' },
        { value: 'month', label: 'Month' },
        { value: 'year', label: 'Year' },
    ]
    const index = options.findIndex((o) => o.value === period)
    return (
        <div>
            <RadioGroup value={period} onValueChange={setPeriod} aria-label="Period" className="relative inline-grid grid-cols-3 rounded-full bg-white/10 p-1">
                {/* The white pill slides under the chosen option */}
                <span
                    aria-hidden="true"
                    className="absolute inset-y-1 start-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-white shadow translate-x-[calc(var(--i)*100%)] transition-[translate] duration-300 ease-out motion-reduce:transition-none rtl:-translate-x-[calc(var(--i)*100%)]"
                    style={{ ['--i' as string]: index }}
                />
                {options.map((option) => (
                    <label
                        key={option.value}
                        className="relative z-10 cursor-pointer rounded-full px-5 py-1.5 text-center text-sm font-medium text-neutral-300 transition-colors has-[:checked]:text-black has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white"
                    >
                        <RadioGroup.Item value={option.value} className="sr-only" />
                        {option.label}
                    </label>
                ))}
            </RadioGroup>
            <p className="mt-3 text-sm text-neutral-400">Showing the last {period}.</p>
        </div>
    )
}
