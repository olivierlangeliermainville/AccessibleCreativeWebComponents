import { useState, type ReactNode } from 'react'
import { Slider } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4">{children}</div>
        </article>
    )
}

// The track is the 24px hit area; bg-clip-content paints only the thin bar in its middle
const track =
    'block h-6 w-full max-w-sm cursor-pointer rounded-full bg-white/15 bg-clip-content py-[9px] data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50'
const range = 'inset-y-[9px] rounded-full bg-emerald-400'
const thumb =
    'top-1/2 block size-5 -translate-y-1/2 rounded-full border-2 border-emerald-400 bg-white shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

const sizes = ['XS', 'S', 'M', 'L', 'XL']
const sizeNames = ['Extra small', 'Small', 'Medium', 'Large', 'Extra large']

export function Showcase() {
    const [volume, setVolume] = useState([60])
    const [price, setPrice] = useState([200, 800])
    const [committed, setCommitted] = useState([200, 800])

    return (
        <div className="space-y-12">
            <Demo
                title="Volume"
                description="One thumb, named by Slider.Label. Arrows step by 1, PageUp/PageDown by 10, Home/End jump to the ends. Press anywhere on the track to jump there."
                props={`<Slider value={volume} onValueChange={setVolume} getValueText={(v) => \`\${v}%\`}>
  <Slider.Label>Volume</Slider.Label>
  <Slider.Track><Slider.Range /><Slider.Thumb /></Slider.Track>
</Slider>`}
            >
                <Slider value={volume} onValueChange={setVolume} getValueText={(v) => `${v}%`}>
                    <div className="flex max-w-sm justify-between text-sm">
                        <Slider.Label>Volume</Slider.Label>
                        <span aria-hidden="true" className="text-neutral-400">
                            {volume[0]}%
                        </span>
                    </div>
                    <Slider.Track className={track}>
                        <Slider.Range className={range} />
                        <Slider.Thumb className={thumb} />
                    </Slider.Track>
                </Slider>
            </Demo>

            <Demo
                title="Price range (two thumbs)"
                description="Each thumb has its own name, and its bounds follow the other thumb so they can't cross. onValueCommit fires once a drag or key press is done: the moment to fetch results."
                props={`<Slider value={price} onValueChange={setPrice} onValueCommit={search} max={1000} step={10} minStepsBetweenThumbs={5}>
  <Slider.Thumb index={0} aria-label="Minimum price" />
  <Slider.Thumb index={1} aria-label="Maximum price" />
</Slider>`}
            >
                <Slider
                    value={price}
                    onValueChange={setPrice}
                    onValueCommit={setCommitted}
                    max={1000}
                    step={10}
                    minStepsBetweenThumbs={5}
                    getValueText={(v) => `$${v}`}
                >
                    <div className="flex max-w-sm justify-between text-sm">
                        <Slider.Label>Price</Slider.Label>
                        <span aria-hidden="true" className="text-neutral-400">
                            ${price[0]} to ${price[1]}
                        </span>
                    </div>
                    <Slider.Track className={track}>
                        <Slider.Range className={range} />
                        <Slider.Thumb index={0} aria-label="Minimum price" className={thumb} />
                        <Slider.Thumb index={1} aria-label="Maximum price" className={thumb} />
                    </Slider.Track>
                </Slider>
                <p className="mt-2 text-sm text-neutral-400">
                    Searching ${committed[0]} to ${committed[1]}
                </p>
            </Demo>

            <Demo
                title="Steps with words"
                description="getValueText makes screen readers say the size, not its index."
                props={`<Slider defaultValue={[2]} max={4} getValueText={(v) => sizeNames[v]}>`}
            >
                <Slider defaultValue={[2]} max={4} getValueText={(v) => sizeNames[v]}>
                    <Slider.Label className="text-sm">Text size</Slider.Label>
                    <Slider.Track className={track}>
                        <Slider.Range className={range} />
                        <Slider.Thumb className={thumb} />
                    </Slider.Track>
                    <div aria-hidden="true" className="flex max-w-sm justify-between text-xs text-neutral-400">
                        {sizes.map((size) => (
                            <span key={size}>{size}</span>
                        ))}
                    </div>
                </Slider>
            </Demo>

            <Demo
                title="Vertical and disabled"
                description="Up raises a vertical slider. A disabled slider leaves the tab order but still says its value."
                props={`<Slider orientation="vertical" />  <Slider disabled />`}
            >
                <div className="flex items-end gap-12">
                    <Slider orientation="vertical" defaultValue={[30]}>
                        <Slider.Track className="block h-40 w-6 cursor-pointer rounded-full bg-white/15 bg-clip-content px-[9px]">
                            <Slider.Range className="inset-x-[9px] rounded-full bg-emerald-400" />
                            <Slider.Thumb aria-label="Bass" className="left-1/2 block size-5 -translate-x-1/2 rounded-full border-2 border-emerald-400 bg-white" />
                        </Slider.Track>
                    </Slider>
                    <Slider defaultValue={[70]} disabled className="w-48">
                        <Slider.Track className={track}>
                            <Slider.Range className={range} />
                            <Slider.Thumb aria-label="Locked brightness" className={thumb} />
                        </Slider.Track>
                    </Slider>
                </div>
            </Demo>
        </div>
    )
}
