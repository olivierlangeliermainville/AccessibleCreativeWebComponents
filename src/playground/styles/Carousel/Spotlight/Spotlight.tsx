import { Carousel } from '../../../../components/Carousel'
import { ring } from '../../types'

const round = `grid size-10 cursor-pointer place-items-center rounded-full bg-white/10 text-lg hover:bg-white/20 aria-disabled:cursor-not-allowed aria-disabled:opacity-30 ${ring}`

const places = [
    { name: 'Lisbon', tone: 'from-amber-500 to-rose-600' },
    { name: 'Reykjavík', tone: 'from-sky-500 to-indigo-700' },
    { name: 'Oaxaca', tone: 'from-orange-500 to-fuchsia-700' },
    { name: 'Kyoto', tone: 'from-emerald-500 to-teal-800' },
    { name: 'Marrakesh', tone: 'from-yellow-500 to-orange-700' },
    { name: 'Hobart', tone: 'from-cyan-500 to-blue-800' },
]

export function Spotlight() {
    return (
        <Carousel aria-label="Destinations" gap={16} drag>
            <Carousel.Track className="py-2">
                {places.map((place) => (
                    <Carousel.Slide key={place.name} className="group w-56">
                        {/* data-active marks the slides in view; the ones half out of view fade back */}
                        <div
                            className={`grid aspect-[3/4] place-items-end rounded-2xl bg-linear-to-br p-4 text-xl font-semibold text-white ${place.tone} scale-90 opacity-40 transition-[scale,opacity] duration-500 group-data-[active]:scale-100 group-data-[active]:opacity-100 motion-reduce:transition-none`}
                        >
                            {place.name}
                        </div>
                    </Carousel.Slide>
                ))}
            </Carousel.Track>
            <div className="mt-4 flex items-center gap-2">
                <Carousel.Prev className={round}>
                    <span aria-hidden="true">←</span>
                </Carousel.Prev>
                <Carousel.Next className={round}>
                    <span aria-hidden="true">→</span>
                </Carousel.Next>
            </div>
        </Carousel>
    )
}
