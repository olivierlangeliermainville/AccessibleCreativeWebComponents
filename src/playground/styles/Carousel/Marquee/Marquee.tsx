import { Carousel, useCarouselState } from '../../../../components/Carousel'
import { ring } from '../../types'

const logos = ['Northwind', 'Umbra', 'Halcyon', 'Fieldnote', 'Kestrel', 'Lumen', 'Ostrava', 'Pinecone']

// Uses useCarouselState, so it has to sit inside <Carousel>. The visible word matches the label it gets.
function PlayPause() {
    const { playing } = useCarouselState()
    return (
        <Carousel.PlayPause className={`absolute end-0 -top-12 cursor-pointer rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20 ${ring}`}>
            {playing ? 'Pause' : 'Play'}
        </Carousel.PlayPause>
    )
}

export function Marquee() {
    return (
        <Carousel
            type="infinite"
            aria-label="Our clients"
            gap={12}
            drag={{ momentum: true }}
            autoPlay={{ speed: 0.5, ease: { pause: { duration: 700 } } }}
            className="relative"
        >
            {/* First in the Tab order, as WCAG 2.2.2 asks for anything that moves on its own */}
            <PlayPause />
            <Carousel.Track className="[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
                {logos.map((logo) => (
                    <Carousel.Slide key={logo} className="w-40">
                        <div className="grid h-16 place-items-center rounded-lg border border-white/10 font-serif text-lg tracking-wide text-neutral-300">
                            {logo}
                        </div>
                    </Carousel.Slide>
                ))}
            </Carousel.Track>
        </Carousel>
    )
}
