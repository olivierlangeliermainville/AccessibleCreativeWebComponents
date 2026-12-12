import { useState } from 'react'
import { Slider } from '../../components/Slider'
import type { StyleDef } from './types'

function hueName(hue: number) {
    const names = ['red', 'orange', 'yellow', 'lime', 'green', 'teal', 'cyan', 'blue', 'indigo', 'violet', 'magenta', 'pink']
    return names[Math.round(hue / 30) % 12]
}

function Hue() {
    const [hue, setHue] = useState([210])
    return (
        <div className="flex max-w-md items-center gap-6">
            <Slider value={hue} onValueChange={setHue} max={359} getValueText={(v) => `${v} degrees, ${hueName(v)}`} className="flex-1">
                <Slider.Label className="text-sm">Hue</Slider.Label>
                <Slider.Track className="mt-2 block h-4 cursor-pointer rounded-full bg-[linear-gradient(to_right,red,yellow,lime,cyan,blue,magenta,red)] rtl:bg-[linear-gradient(to_left,red,yellow,lime,cyan,blue,magenta,red)]">
                    <Slider.Thumb
                        className="top-1/2 block size-7 -translate-y-1/2 rounded-full border-4 border-white shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        style={{ backgroundColor: `hsl(${hue[0]} 100% 50%)` }}
                    />
                </Slider.Track>
            </Slider>
            <div aria-hidden="true" className="grid size-16 shrink-0 place-items-center rounded-2xl text-xs font-medium text-black" style={{ backgroundColor: `hsl(${hue[0]} 100% 50%)` }}>
                {hue[0]}°
            </div>
        </div>
    )
}

function Glow() {
    const [volume, setVolume] = useState([40])
    return (
        <Slider value={volume} onValueChange={setVolume} getValueText={(v) => `${v}%`} className="group max-w-sm">
            <div className="flex justify-between text-sm">
                <Slider.Label>Volume</Slider.Label>
                <span aria-hidden="true" className="text-neutral-400 tabular-nums">
                    {volume[0]}%
                </span>
            </div>
            <Slider.Track className="mt-2 block h-8 cursor-pointer rounded-full bg-white/10 bg-clip-content py-2.5 transition-[padding] duration-200 hover:py-2 motion-reduce:transition-none">
                <Slider.Range className="inset-y-2.5 rounded-full bg-linear-to-r from-indigo-500 to-pink-400 shadow-[0_0_16px_var(--color-pink-500)] transition-[top,bottom] duration-200 group-hover:inset-y-2 rtl:bg-linear-to-l" />
                <Slider.Thumb className="top-1/2 block size-5 -translate-y-1/2 scale-75 rounded-full bg-white shadow-[0_0_12px_var(--color-pink-400)] transition-[scale] duration-200 group-hover:scale-100 focus-visible:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-125 motion-reduce:transition-none" />
            </Slider.Track>
        </Slider>
    )
}

export const sliderStyles: StyleDef[] = [
    {
        slug: 'hue-picker',
        name: 'Hue picker',
        kind: 'look',
        summary: 'A rainbow track whose thumb takes on the colour it points at.',
        technique: [
            'getValueText says “210 degrees, blue”, so screen readers hear a colour, not only a number.',
            'The swatch beside it is decoration; the value text carries the same information.',
            'The gradient reverses in right-to-left pages, to match the slider’s direction.',
        ],
        Demo: Hue,
    },
    {
        slug: 'glow',
        name: 'Glowing volume',
        kind: 'motion',
        summary: 'A slim glowing bar that thickens on hover, with a thumb that grows when you grab or focus it.',
        technique: [
            'The track thickens by changing its padding; the range and thumb follow with group-hover.',
            'Focus makes the thumb bigger as well as outlining it.',
            'All transitions turn off with motion-reduce.',
        ],
        Demo: Glow,
    },
]
