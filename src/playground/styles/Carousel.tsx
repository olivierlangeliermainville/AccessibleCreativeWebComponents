import { Carousel, useCarouselState } from '../../components/Carousel'
import { ring, type StyleDef } from './types'

const round = `grid size-10 cursor-pointer place-items-center rounded-full bg-white/10 text-lg hover:bg-white/20 aria-disabled:cursor-not-allowed aria-disabled:opacity-30 ${ring}`

const places = [
    { name: 'Lisbon', tone: 'from-amber-500 to-rose-600' },
    { name: 'Reykjavík', tone: 'from-sky-500 to-indigo-700' },
    { name: 'Oaxaca', tone: 'from-orange-500 to-fuchsia-700' },
    { name: 'Kyoto', tone: 'from-emerald-500 to-teal-800' },
    { name: 'Marrakesh', tone: 'from-yellow-500 to-orange-700' },
    { name: 'Hobart', tone: 'from-cyan-500 to-blue-800' },
]

function Spotlight() {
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

function Marquee() {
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

export const carouselStyles: StyleDef[] = [
    {
        slug: 'spotlight',
        name: 'Spotlight',
        kind: 'motion',
        summary: 'Slides in view are full size; the ones peeking in from the edges shrink and fade back.',
        technique: [
            'Carousel.Slide sets data-active on the slides in view, so group-data-[active] does the rest.',
            'The effect is on a child of the slide: the slide’s own transform is used for its position.',
            'Slides out of view are also hidden from screen readers and from Tab by the carousel.',
        ],
        Demo: Spotlight,
    },
    {
        slug: 'marquee',
        name: 'Logo marquee',
        kind: 'motion',
        summary: 'A row of names that glides forever, fades out at both edges and eases to a stop on hover.',
        technique: [
            'type="infinite" with autoPlay speed gives a constant glide instead of steps.',
            'Carousel.PlayPause comes first so keyboard users can stop it before anything else.',
            'The fade at the edges is a mask-image, so it works on any background.',
            'With reduced motion, the carousel does not glide.',
        ],
        Demo: Marquee,
    },
]
