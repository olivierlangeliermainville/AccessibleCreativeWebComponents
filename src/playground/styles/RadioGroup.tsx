import { useState } from 'react'
import { RadioGroup } from '../../components/RadioGroup'
import type { StyleDef } from './types'

function Segmented() {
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

const colors = [
    { value: 'sand', label: 'Sand', hex: '#d6c3a5' },
    { value: 'sage', label: 'Sage', hex: '#9caf88' },
    { value: 'clay', label: 'Clay', hex: '#c0714f' },
    { value: 'ink', label: 'Ink', hex: '#2c3e63' },
    { value: 'plum', label: 'Plum', hex: '#7b4b6e' },
]

function Swatches() {
    const [color, setColor] = useState<string | null>('sage')
    const chosen = colors.find((c) => c.value === color)
    return (
        <RadioGroup value={color} onValueChange={setColor} className="space-y-3">
            <RadioGroup.Label className="font-medium">
                Colour: <span className="font-normal text-neutral-400">{chosen?.label}</span>
            </RadioGroup.Label>
            <div className="flex gap-3">
                {colors.map((c) => (
                    <RadioGroup.Item
                        key={c.value}
                        value={c.value}
                        aria-label={c.label}
                        style={{ backgroundColor: c.hex }}
                        className="size-9 cursor-pointer appearance-none rounded-full border-2 border-white/20 transition-[box-shadow,scale] duration-200 hover:scale-110 checked:shadow-[0_0_0_3px_var(--color-neutral-950),0_0_0_5px_white] focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-white motion-reduce:transition-none rtl:-translate-x-[calc(var(--i)*100%)]"
                    />
                ))}
            </div>
        </RadioGroup>
    )
}

export const radioGroupStyles: StyleDef[] = [
    {
        slug: 'segmented',
        name: 'Segmented control',
        kind: 'motion',
        summary: 'Three options in a pill, with a white highlight that slides to the one you pick.',
        technique: [
            'The radios are real but visually hidden; each label shows its state with has-[:checked].',
            'Focus is drawn on the label with has-[:focus-visible], since the radio itself is hidden.',
            'Arrow keys move and select, as in any radio group.',
        ],
        Demo: Segmented,
    },
    {
        slug: 'swatches',
        name: 'Colour swatches',
        kind: 'look',
        summary: 'Round colour swatches, with a ring around the chosen one and its name in the label.',
        technique: [
            'Each radio is the swatch: appearance-none, a background colour and an aria-label with the colour’s name.',
            'The chosen ring is a double box-shadow, so it shows on light and dark colours alike.',
            'The name next to the label repeats the choice in words.',
        ],
        Demo: Swatches,
    },
]
