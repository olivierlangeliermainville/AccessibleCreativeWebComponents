import { useState } from 'react'
import { RadioGroup } from '../../../../components/RadioGroup'

const colors = [
    { value: 'sand', label: 'Sand', hex: '#d6c3a5' },
    { value: 'sage', label: 'Sage', hex: '#9caf88' },
    { value: 'clay', label: 'Clay', hex: '#c0714f' },
    { value: 'ink', label: 'Ink', hex: '#2c3e63' },
    { value: 'plum', label: 'Plum', hex: '#7b4b6e' },
]

export function Swatches() {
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
