import { render, screen } from '@testing-library/vue'
import { fireEvent } from '@testing-library/dom'
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest'
import { defineComponent, h, nextTick, reactive } from 'vue'
import { Carousel, useCarouselState, useCarouselFrame } from './index'
import type { MotionFrame } from './index'

// Behaviour, with fake time so autoplay, steering and easing are exact.
// Option resolution is shared with React and tested there (Carousel.api.test.tsx).

beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 100 })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 300 })
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
    Element.prototype.setPointerCapture = vi.fn()
})

beforeEach(() => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
        addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(), onchange: null,
    })) as unknown as typeof window.matchMedia
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
})
afterEach(() => vi.useRealTimers())

// Lets Vue apply what just changed: re-render, and restart any watcher that depends on it
const flush = async () => {
    await nextTick()
    await nextTick()
}
const advance = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await flush()
}
const fire = async (event: () => void) => {
    event()
    await flush()
}

// Reads what the public composables give, from inside the carousel
let state: ReturnType<typeof useCarouselState>
let frames: MotionFrame[]
const Probe = defineComponent(() => {
    state = useCarouselState()
    useCarouselFrame((frame) => frames.push(frame))
    return () => null
})
const velocity = () => (frames.length ? frames[frames.length - 1].velocity : 0)

async function renderCarousel(initial: Record<string, unknown> = {}, slides = 6) {
    frames = []
    const props = reactive({ ...initial })
    const result = render({
        render: () =>
            h(Carousel, { 'aria-label': 'Test', type: 'infinite', ...props }, () => [
                h(Carousel.Track, null, () =>
                    Array.from({ length: slides }, (_, i) => h(Carousel.Slide, { key: i }, () => `Slide ${i + 1}`)),
                ),
                h(Carousel.Prev, null, () => 'Prev'),
                h(Carousel.Next, null, () => 'Next'),
                h(Carousel.PlayPause, null, () => 'Play'),
                h(Probe),
            ]),
    })
    await flush()
    return { ...result, props }
}
const prev = () => screen.getByRole('button', { name: 'Previous slide' })
const next = () => screen.getByRole('button', { name: 'Next slide' })
const section = () => screen.getByRole('region', { name: 'Test' })

describe('glide direction (Vue)', () => {
    it('heads forward by default, like step mode', async () => {
        await renderCarousel({ autoPlay: { speed: 1 } })
        await advance(1000)
        expect(velocity()).toBeGreaterThan(0.8)
        expect(state.direction.value).toBe('forward')
    })

    it('starts backward when asked', async () => {
        await renderCarousel({ autoPlay: { speed: 1, direction: 'backward' } })
        await advance(1000)
        expect(velocity()).toBeLessThan(-0.8)
        expect(state.direction.value).toBe('backward')
    })
})

describe('step direction (Vue)', () => {
    it('steps forward by default', async () => {
        const onSlideChange = vi.fn()
        await renderCarousel({ autoPlay: { interval: 1000 }, onSlideChange })
        await advance(1100)
        expect(onSlideChange).toHaveBeenLastCalledWith(1)
    })

    it('steps backward when asked', async () => {
        const onSlideChange = vi.fn()
        await renderCarousel({ autoPlay: { interval: 1000, direction: 'backward' }, onSlideChange })
        await advance(1100)
        expect(onSlideChange).toHaveBeenLastCalledWith(5)
    })
})

describe('steering with the buttons (Vue)', () => {
    it('does nothing unless switched on', async () => {
        await renderCarousel({ autoPlay: { speed: 1 } })
        await advance(500)
        await fire(() => fireEvent.click(prev()))
        await advance(1500)
        expect(state.direction.value).toBe('forward')
        expect(velocity()).toBeGreaterThan(0.8)
    })

    it('turns a glide round, and back', async () => {
        await renderCarousel({ autoPlay: { speed: 1, steer: { buttons: true } } })
        await advance(500)
        await fire(() => fireEvent.click(prev()))
        await advance(1500)
        expect(state.direction.value).toBe('backward')
        expect(velocity()).toBeLessThan(-0.8)

        await fire(() => fireEvent.click(next()))
        await advance(1500)
        expect(state.direction.value).toBe('forward')
        expect(velocity()).toBeGreaterThan(0.8)
    })

    it('turns step autoplay too: after Prev it keeps stepping backward', async () => {
        const onSlideChange = vi.fn()
        await renderCarousel({ autoPlay: { interval: 1000, steer: { buttons: true } }, onSlideChange })
        await fire(() => fireEvent.click(prev()))
        expect(onSlideChange).toHaveBeenLastCalledWith(5) // the press itself moved back one
        await advance(1500)                                // the wait restarts after a move
        expect(onSlideChange).toHaveBeenLastCalledWith(4) // and the next automatic step goes backward
    })

    it('is what useCarouselState.next and prev do too', async () => {
        await renderCarousel({ autoPlay: { speed: 1, steer: { buttons: true } } })
        await advance(300)
        await fire(() => state.prev())
        await advance(1500)
        expect(state.direction.value).toBe('backward')
    })
})

describe('steering with a drag (Vue)', () => {
    const track = () => document.querySelector<HTMLElement>('[data-carousel-slide]')!.parentElement as HTMLElement
    async function drag(from: number, to: number) {
        const opts = { pointerId: 1, pointerType: 'mouse' }
        fireEvent.pointerDown(track(), { clientX: from, button: 0, ...opts })
        const direction = to > from ? 1 : -1
        for (let x = from + direction * 10; direction * (to - x) > 0; x += direction * 10) {
            fireEvent.pointerMove(track(), { clientX: x, buttons: 1, ...opts })
        }
        fireEvent.pointerMove(track(), { clientX: to, buttons: 1, ...opts })
        fireEvent.pointerUp(track(), { clientX: to, ...opts })
        await flush()
    }

    it('sets the direction you pushed (glide)', async () => {
        await renderCarousel({ drag: true, autoPlay: { speed: 1, steer: { drag: true } } })
        await advance(300)
        await drag(300, 100) // dragging left pushes forward
        await advance(300)
        expect(state.direction.value).toBe('forward')
        await drag(100, 300) // dragging right pushes backward
        await advance(1500)
        expect(state.direction.value).toBe('backward')
        expect(velocity()).toBeLessThan(-0.8)
    })

    it('sets the direction you pushed (step)', async () => {
        await renderCarousel({ drag: true, autoPlay: { interval: 1000, steer: { drag: true } } })
        await drag(100, 300)
        await advance(100)
        expect(state.direction.value).toBe('backward')
    })

    it('ends the drag when released outside the carousel', async () => {
        const onDragChange = vi.fn()
        await renderCarousel({ drag: true, onDragChange })
        const opts = { pointerId: 1, pointerType: 'mouse' }
        fireEvent.pointerDown(track(), { clientX: 300, button: 0, ...opts })
        await fire(() => fireEvent.pointerMove(track(), { clientX: 250, buttons: 1, ...opts }))
        expect(track().hasAttribute('data-dragging')).toBe(true)
        expect(onDragChange).toHaveBeenLastCalledWith(true)
        await fire(() => fireEvent.pointerUp(document.body, { clientX: 100, ...opts }))
        await advance(100)
        expect(track().hasAttribute('data-dragging')).toBe(false)
        expect(onDragChange).toHaveBeenLastCalledWith(false)
    })

    it('ignores a second finger pressing mid-drag', async () => {
        await renderCarousel({ drag: true })
        const first = { pointerId: 1, pointerType: 'touch' }
        const second = { pointerId: 2, pointerType: 'touch' }
        fireEvent.pointerDown(track(), { clientX: 300, ...first })
        fireEvent.pointerMove(track(), { clientX: 250, buttons: 1, ...first })
        fireEvent.pointerDown(track(), { clientX: 50, ...second })
        await fire(() => fireEvent.pointerUp(track(), { clientX: 50, ...second }))
        expect(track().hasAttribute('data-dragging')).toBe(true) // the second finger changed nothing
        await fire(() => fireEvent.pointerUp(track(), { clientX: 250, ...first }))
        await advance(100)
        expect(track().hasAttribute('data-dragging')).toBe(false)
    })

    it('ignores a tiny nudge', async () => {
        await renderCarousel({ drag: true, autoPlay: { speed: 1, steer: { drag: true } } })
        await advance(300)
        await drag(300, 297) // under the 5px threshold, so it is not a drag at all
        await advance(300)
        expect(state.direction.value).toBe('forward')
    })

    it('does nothing unless switched on', async () => {
        await renderCarousel({ drag: true, autoPlay: { speed: 1 } })
        await advance(300)
        await drag(100, 300)
        await advance(300)
        expect(state.direction.value).toBe('forward')
    })
})

describe('steering with page scroll (Vue)', () => {
    const scrollTo = async (y: number) => {
        Object.defineProperty(window, 'scrollY', { value: y, configurable: true })
        await fire(() => window.dispatchEvent(new Event('scroll')))
    }

    it('goes forward as the page scrolls down, backward as it scrolls up', async () => {
        await renderCarousel({ autoPlay: { speed: 1, steer: { scroll: true } } })
        await scrollTo(200)
        expect(state.direction.value).toBe('forward')
        await scrollTo(100)
        expect(state.direction.value).toBe('backward')
        await scrollTo(300)
        expect(state.direction.value).toBe('forward')
    })

    it('can be flipped with inverse', async () => {
        await renderCarousel({ autoPlay: { speed: 1, steer: { scroll: { inverse: true } } } })
        await scrollTo(200)
        expect(state.direction.value).toBe('backward')
        await scrollTo(100)
        expect(state.direction.value).toBe('forward')
    })

    it('ignores movements under 10px', async () => {
        await renderCarousel({ autoPlay: { speed: 1, direction: 'backward', steer: { scroll: true } } })
        await scrollTo(6)
        expect(state.direction.value).toBe('backward')
    })

    it('adds no scroll listener when scroll does not steer', async () => {
        const add = vi.spyOn(window, 'addEventListener')
        await renderCarousel({ autoPlay: { speed: 1 } })
        expect(add.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(0)
        add.mockRestore()
    })

    it('adds one when it does, and removes it on unmount', async () => {
        const add = vi.spyOn(window, 'addEventListener')
        const remove = vi.spyOn(window, 'removeEventListener')
        const { unmount } = await renderCarousel({ autoPlay: { speed: 1, steer: { scroll: true } } })
        expect(add.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(1)
        unmount()
        expect(remove.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(1)
        add.mockRestore()
        remove.mockRestore()
    })

    it('does not let a later scroll overrule a drag or button that came after it', async () => {
        await renderCarousel({ autoPlay: { speed: 1, steer: { scroll: true, buttons: true } } })
        await scrollTo(200)                          // forward
        await fire(() => fireEvent.click(prev()))    // the button turns it backward
        expect(state.direction.value).toBe('backward')
        await scrollTo(260)                          // still scrolling down: not a turn, so the button keeps the say
        expect(state.direction.value).toBe('backward')
        await scrollTo(100)                          // a real turn (up) wins again
        expect(state.direction.value).toBe('backward')
        await scrollTo(300)
        expect(state.direction.value).toBe('forward')
    })
})

describe('easing (Vue)', () => {
    const pause = () => fire(() => fireEvent.click(screen.getByRole('button', { name: 'Stop slide rotation' })))
    const play = () => fire(() => fireEvent.click(screen.getByRole('button', { name: 'Start slide rotation' })))

    it('stops at once with no pause easing', async () => {
        await renderCarousel({ autoPlay: { speed: 1 } })
        await advance(1000)
        await pause()
        await advance(400)
        expect(Math.abs(velocity())).toBeLessThan(0.05)
    })

    it('slows over the pause duration, then stops', async () => {
        await renderCarousel({ autoPlay: { speed: 1, ease: { pause: { duration: 1500 } } } })
        await advance(2000)
        await pause()
        await advance(300)
        expect(velocity()).toBeGreaterThan(0.3) // still moving a little way into the ease
        await advance(2000)
        expect(Math.abs(velocity())).toBeLessThan(0.05)
    })

    it('eases back up when resumed', async () => {
        await renderCarousel({ autoPlay: { speed: 1, ease: { pause: { duration: 1000 } } } })
        await advance(1500)
        await pause()
        await advance(2000)
        await play()
        await advance(150)
        expect(velocity()).toBeLessThan(0.5) // not at full speed yet
        await advance(2000)
        expect(velocity()).toBeGreaterThan(0.9)
    })

    it('does not restart when the parent passes an equal new autoPlay object', async () => {
        const { props } = await renderCarousel({ autoPlay: { speed: 1, ease: { pause: { duration: 1000 } } } })
        await advance(1500)
        await pause()
        await advance(300)
        const before = velocity()
        props.autoPlay = { speed: 1, ease: { pause: { duration: 1000 } } } // same values, new object
        await advance(16)
        expect(velocity()).toBeLessThan(before) // still easing down, not jumped back
    })
})

describe('pausing (Vue)', () => {
    const hover = () => fire(() => fireEvent.pointerEnter(section(), { pointerType: 'mouse' }))
    const unhover = () => fire(() => fireEvent.pointerLeave(section(), { pointerType: 'mouse' }))

    it('holds still while hovered, by default', async () => {
        await renderCarousel({ autoPlay: { speed: 1 } })
        await advance(1000)
        await hover()
        await advance(1000)
        expect(Math.abs(velocity())).toBeLessThan(0.05)
        await unhover()
        await advance(1000)
        expect(velocity()).toBeGreaterThan(0.8)
    })

    it('keeps going while hovered with pauseOn.hover off', async () => {
        await renderCarousel({ autoPlay: { speed: 1, pauseOn: { hover: false } } })
        await advance(1000)
        await hover()
        await advance(1000)
        expect(velocity()).toBeGreaterThan(0.8)
    })

    it('does not pause for touch, which has no way to leave', async () => {
        await renderCarousel({ autoPlay: { speed: 1 } })
        await advance(1000)
        await fire(() => fireEvent.pointerEnter(section(), { pointerType: 'touch' }))
        await advance(1000)
        expect(velocity()).toBeGreaterThan(0.8)
    })
})

describe('reduced motion (Vue)', () => {
    const onlyWholeSlides = () => frames.every((frame) => Number.isInteger(frame.position))

    it('keeps step autoplay running, jumping instead of sliding', async () => {
        await renderCarousel({ reducedMotion: true, autoPlay: { interval: 1000 } })
        await advance(1100)
        expect(state.activeIndex.value).toBe(1)
        await advance(1300)
        expect(state.activeIndex.value).toBe(2)
        expect(onlyWholeSlides()).toBe(true)
    })

    it('turns glide autoplay into steps every interval', async () => {
        await renderCarousel({ reducedMotion: true, autoPlay: { speed: 1, interval: 1000 } })
        await advance(500)
        expect(state.activeIndex.value).toBe(0)
        await advance(600)
        expect(state.activeIndex.value).toBe(1)
        expect(onlyWholeSlides()).toBe(true)
    })

    it('picks autoplay back up with motion when switched off', async () => {
        const { props } = await renderCarousel({ reducedMotion: true, autoPlay: { interval: 1000 } })
        props.reducedMotion = false
        await flush()
        await advance(1100)
        expect(onlyWholeSlides()).toBe(false) // mid-spring frames
        await advance(1000)
        expect(state.activeIndex.value).toBe(1)
    })
})

describe('the parts (Vue)', () => {
    it('Carousel.PlayPause renders nothing without autoplay', async () => {
        await renderCarousel({})
        expect(screen.queryByRole('button', { name: /slide rotation/ })).toBeNull()
    })

    it('Carousel.PlayPause renders with autoplay and flips its label', async () => {
        await renderCarousel({ autoPlay: { interval: 1000 } })
        await fire(() => fireEvent.click(screen.getByRole('button', { name: 'Stop slide rotation' })))
        expect(screen.getByRole('button', { name: 'Start slide rotation' })).toBeInTheDocument()
    })

    it('counts the slides when a scoped slot comes before the Track', async () => {
        render({
            render: () =>
                h(Carousel, { 'aria-label': 'Scoped', type: 'infinite', autoPlay: true }, () => [
                    h(Carousel.PlayPause, null, {
                        default: ({ playing }: { playing: boolean }) => (playing ? 'Pause' : 'Play'),
                    }),
                    h('div', [
                        h(Carousel.Track, null, () => [1, 2, 3, 4].map((n) => h(Carousel.Slide, { key: n }, () => `S${n}`))),
                    ]),
                ]),
        })
        await flush()
        expect(screen.getByRole('button', { name: 'Stop slide rotation' })).toHaveTextContent('Pause')
        expect(document.querySelector('[aria-label="1 of 4"]')).not.toBeNull()
    })

    it('writes no CSS variables unless asked', async () => {
        await renderCarousel({ autoPlay: { speed: 1 } })
        await advance(1000)
        expect(section().style.getPropertyValue('--carousel-velocity')).toBe('')
    })

    it('writes them when asked', async () => {
        await renderCarousel({ autoPlay: { speed: 1 }, cssVariables: true })
        await advance(1000)
        expect(parseFloat(section().style.getPropertyValue('--carousel-velocity'))).toBeGreaterThan(0.8)
    })

    it('exposes only the slides on screen', async () => {
        await renderCarousel({ reducedMotion: true })
        const exposed = Array.from(document.querySelectorAll('[data-carousel-slide]')).filter(
            (slide) => !slide.hasAttribute('aria-hidden'),
        )
        expect(exposed.map((slide) => slide.textContent)).toEqual(['Slide 1', 'Slide 2', 'Slide 3'])
        expect(document.querySelectorAll('[data-carousel-slide][aria-hidden="true"]')[0]).toHaveAttribute('inert')
    })

    it('announces the new position after Next', async () => {
        await renderCarousel({ reducedMotion: true })
        await fire(() => fireEvent.click(next()))
        expect(screen.getByRole('status')).toHaveTextContent('Slides 2 to 4 of 6')
    })
})

describe('the public composables (Vue)', () => {
    it('useCarouselState: goTo takes the shorter way round', async () => {
        await renderCarousel({ reducedMotion: true })
        await fire(() => state.goTo(4))
        expect(state.activeIndex.value).toBe(4)
        await fire(() => state.goTo(0))
        expect(state.activeIndex.value).toBe(0)
    })

    it('useCarouselState: next and prev wrap in infinite mode', async () => {
        await renderCarousel({ reducedMotion: true })
        await fire(() => state.prev())
        expect(state.activeIndex.value).toBe(5)
        await fire(() => state.next())
        expect(state.activeIndex.value).toBe(0)
    })

    it('events do not fire on mount, and fire on change', async () => {
        const onSlideChange = vi.fn()
        const onPlayingChange = vi.fn()
        await renderCarousel({ reducedMotion: true, onSlideChange, onPlayingChange, autoPlay: true })
        expect(onSlideChange).not.toHaveBeenCalled()
        await fire(() => fireEvent.click(next()))
        expect(onSlideChange).toHaveBeenCalledWith(1)
        await fire(() => fireEvent.click(screen.getByRole('button', { name: 'Stop slide rotation' })))
        expect(onPlayingChange).toHaveBeenCalledWith(false)
    })
})
