import { useState } from 'react'
import { Slider } from '../../../../components/Slider'

function hueName(hue: number) {
    const names = ['red', 'orange', 'yellow', 'lime', 'green', 'teal', 'cyan', 'blue', 'indigo', 'violet', 'magenta', 'pink']
    return names[Math.round(hue / 30) % 12]
}

export function HuePicker() {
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
