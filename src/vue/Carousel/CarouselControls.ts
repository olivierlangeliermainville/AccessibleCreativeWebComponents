import { defineComponent, h, type SlotsType } from 'vue'
import type { Sign } from '../../components/Carousel/internal'
import { callHandler } from '../shared'
import { useCarousel } from './context'

// aria-disabled, not disabled: a disabled button drops focus when it reaches an end.
// Your @click only runs when the button can move.
function stepButton(name: string, sign: Sign) {
    return defineComponent({
        name,
        inheritAttrs: false,
        setup(_, { slots, attrs }) {
            const carousel = useCarousel()
            const isEnabled = () => (sign === 1 ? carousel.canNext : carousel.canPrev)

            return () => {
                const { onClick, ...rest } = attrs
                return h(
                    'button',
                    {
                        'aria-label': sign === 1 ? carousel.labels.next : carousel.labels.prev,
                        'aria-disabled': isEnabled() ? undefined : 'true',
                        ...rest,
                        type: 'button',
                        onClick: (event: MouseEvent) => {
                            if (!isEnabled()) return
                            callHandler(onClick, event)
                            carousel.step(sign)
                        },
                    },
                    slots.default?.(),
                )
            }
        },
    })
}

export const CarouselPrev = stepButton('CarouselPrev', -1)
export const CarouselNext = stepButton('CarouselNext', 1)

// Place this first inside <Carousel> so it is first in the Tab order. It renders nothing when there
// is no autoplay, so you can leave it in. The label says what pressing it will do, so it needs no
// aria-pressed. The default slot gets `{ playing }`, to swap a play and a pause icon.
export const CarouselPlayPause = defineComponent({
    name: 'CarouselPlayPause',
    inheritAttrs: false,
    slots: Object as SlotsType<{ default?: (state: { playing: boolean }) => unknown }>,
    setup(_, { slots, attrs }) {
        const carousel = useCarousel()

        return () => {
            if (!carousel.autoPlayable) return null
            const { onClick, ...rest } = attrs
            return h(
                'button',
                {
                    'aria-label': carousel.playing ? carousel.labels.pause : carousel.labels.play,
                    ...rest,
                    type: 'button',
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        carousel.setPlaying(!carousel.playing)
                    },
                },
                slots.default?.({ playing: carousel.playing }) as never,
            )
        }
    },
})
