import { useState } from 'react'
import { Slider } from '../../../../components/Slider'

export function Glow() {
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
