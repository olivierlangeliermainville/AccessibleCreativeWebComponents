import { Carousel } from '../../../../components/Carousel'
import { ring } from '../../types'
import { fruits } from './fruits'

const round = `grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-white/10 hover:bg-white/20 aria-disabled:cursor-not-allowed aria-disabled:opacity-30 ${ring}`
const dot = `size-2 cursor-pointer rounded-full bg-white/30 hover:bg-white/60 aria-[current=true]:bg-white ${ring}`

/**
 * The real content of the 3D cluster: one slide per fruit, with what there is to know about it.
 * Everything the scene shows is here as text, so the canvas itself can stay decorative.
 * `onSlideChange` tells the scene which fruit to pick up.
 */
export function FruitCarousel({ onSlideChange, className = '' }: { onSlideChange: (index: number) => void; className?: string }) {
    return (
        <Carousel
            aria-label="Fruit"
            drag
            gap={16}
            type="infinite"
            onSlideChange={onSlideChange}
            className={`border border-white/10 bg-black/70 p-4 text-sm text-neutral-300 backdrop-blur-md ${className}`}
        >
            <Carousel.Track>
                {fruits.map((fruit) => (
                    <Carousel.Slide key={fruit.name} className="w-full">
                        <h3 className="text-base font-semibold text-white">{fruit.name}</h3>
                        <p className="mt-1">{fruit.description}</p>
                        <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
                            {fruit.facts.map((fact) => (
                                <div key={fact.label} className="contents">
                                    <dt className="text-neutral-500">{fact.label}</dt>
                                    <dd className="text-neutral-200">{fact.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </Carousel.Slide>
                ))}
            </Carousel.Track>
            <div className="mt-4 flex items-center justify-between gap-3">
                <Carousel.Prev className={round}>
                    <span aria-hidden="true">←</span>
                </Carousel.Prev>
                <Carousel.Dots className="flex gap-2" dotClassName={dot} />
                <Carousel.Next className={round}>
                    <span aria-hidden="true">→</span>
                </Carousel.Next>
            </div>
        </Carousel>
    )
}
