import { defineComponent, h, type SlotsType } from 'vue'
import { useCarousel } from './context'

export type DotSlotProps = { index: number; active: boolean; count: number }

// One button per place the carousel can go: pick one to go there. Style the row with `class`, the
// dots with `dot-class`, and put something in each dot with the default slot.
// The current dot has aria-current="true": style it with `aria-[current=true]:` in Tailwind
// or `[aria-current=true]` in CSS.
export const CarouselDots = defineComponent({
    name: 'CarouselDots',
    props: {
        // Class for every dot, which is a button
        dotClass: String,
    },
    slots: Object as SlotsType<{ default?: (dot: DotSlotProps) => unknown }>,
    setup(props, { slots }) {
        const carousel = useCarousel()

        return () => {
            // A carousel with ends can only reach slideCount - visibleCount + 1 positions, so that many dots:
            // with 8 slides and 4 showing, the last three slides can't be a place to stop. One that loops can
            // stop on every slide.
            const count =
                carousel.type === 'infinite'
                    ? carousel.slideCount
                    : Math.max(1, carousel.slideCount - carousel.visibleCount + 1)
            if (count <= 1) return null // nothing to choose between

            // Your attributes (class, id, aria-label) land on this wrapper
            return h(
                'div',
                { role: 'group', 'aria-label': carousel.labels.dots },
                Array.from({ length: count }, (_, index) => {
                    const active = index === carousel.activeIndex
                    return h(
                        'button',
                        {
                            key: index,
                            type: 'button',
                            class: props.dotClass,
                            'aria-label': carousel.labels.goTo(index + 1),
                            'aria-current': active ? 'true' : undefined,
                            onClick: () => carousel.goTo(index),
                        },
                        slots.default?.({ index, active, count }) as never,
                    )
                }),
            )
        }
    },
})
