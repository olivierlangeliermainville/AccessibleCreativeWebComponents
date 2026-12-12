import { render, screen } from '@testing-library/vue'
import { fireEvent } from '@testing-library/dom'
import { axe } from 'jest-axe'
import { describe, it, expect, beforeAll, beforeEach, vi } from 'vitest'
import { h, nextTick } from 'vue'
import { Carousel } from './index'

// jsdom has no layout, so give every element a size: the track is 300px wide and each slide is
// 100px wide, which means 3 slides fit at once.
beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 100 })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 300 })
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
})

beforeEach(() => {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: false, media: query, addEventListener: vi.fn(), removeEventListener: vi.fn(),
        addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(), onchange: null,
    })) as unknown as typeof window.matchMedia
})

const slidesOf = (count: number) => () =>
    Array.from({ length: count }, (_, i) => h(Carousel.Slide, { key: i }, () => `Slide ${i + 1}`))

async function setup({ slides = 6, dots = {}, ...props }: Record<string, unknown> & { slides?: number; dots?: Record<string, unknown> } = {}) {
    const result = render({
        render: () =>
            h(Carousel, { 'aria-label': 'Test', reducedMotion: true, ...props }, () => [
                h(Carousel.Track, null, slidesOf(slides)),
                h(Carousel.Next, null, () => 'Next'),
                h(Carousel.Dots, dots),
            ]),
    })
    await nextTick() // the track has measured how many slides fit
    return result
}
const click = async (element: Element) => {
    fireEvent.click(element)
    await nextTick()
}
const dots = () => screen.getAllByRole('button', { name: /^Go to slide/ })
const current = () => dots().findIndex((dot) => dot.getAttribute('aria-current') === 'true')
const next = () => screen.getByRole('button', { name: 'Next slide' })

describe('Carousel.Dots (Vue)', () => {
    it('is a labelled group of buttons', async () => {
        await setup({ type: 'infinite' })
        expect(screen.getByRole('group', { name: 'Choose slide' })).toBeInTheDocument()
        dots().forEach((dot) => expect(dot).toHaveAttribute('type', 'button'))
    })

    it('has a dot for every slide in infinite mode', async () => {
        await setup({ type: 'infinite', slides: 6 })
        expect(dots()).toHaveLength(6)
        expect(dots().map((d) => d.getAttribute('aria-label'))).toEqual([1, 2, 3, 4, 5, 6].map((n) => `Go to slide ${n}`))
    })

    it('has a dot for each place it can stop in default mode', async () => {
        // 6 slides with 3 showing: it can stop at slide 1, 2, 3 or 4
        await setup({ slides: 6 })
        expect(dots()).toHaveLength(4)
    })

    it('draws nothing when there is nothing to choose between', async () => {
        await setup({ slides: 3 }) // all three already fit
        expect(screen.queryByRole('group', { name: 'Choose slide' })).toBeNull()
    })

    it('marks the current dot, and moves the mark', async () => {
        await setup({ type: 'infinite' })
        expect(current()).toBe(0)
        expect(dots().filter((d) => d.hasAttribute('aria-current'))).toHaveLength(1)
        await click(next())
        expect(current()).toBe(1)
    })

    it('goes to a slide when its dot is clicked', async () => {
        await setup({ type: 'infinite' })
        await click(dots()[3])
        expect(current()).toBe(3)
    })

    it('takes the short way round in infinite mode', async () => {
        const onSlideChange = vi.fn()
        await setup({ type: 'infinite', onSlideChange })
        await click(dots()[5]) // slide 6 is one step back from slide 1
        expect(current()).toBe(5)
        expect(onSlideChange).toHaveBeenCalledWith(5)
    })

    it('can reach the last dot in default mode', async () => {
        await setup({ slides: 6 })
        await click(dots()[3])
        expect(current()).toBe(3)
        expect(next()).toHaveAttribute('aria-disabled', 'true') // it is at the end
    })

    it('puts the row’s attributes on the wrapper, and dot-class on every dot', async () => {
        await setup({ type: 'infinite', dots: { class: 'row', id: 'my-dots', dotClass: 'dot' } })
        const group = screen.getByRole('group', { name: 'Choose slide' })
        expect(group).toHaveClass('row')
        expect(group).toHaveAttribute('id', 'my-dots')
        dots().forEach((dot) => expect(dot).toHaveClass('dot'))
    })

    it('lets the group be renamed without renaming the dots', async () => {
        await setup({ type: 'infinite', dots: { 'aria-label': 'Pick a photo' } })
        expect(screen.getByRole('group', { name: 'Pick a photo' })).toBeInTheDocument()
        expect(dots().map((d) => d.getAttribute('aria-label'))).toContain('Go to slide 1')
    })

    it('draws what the slot gives for each dot', async () => {
        render({
            render: () =>
                h(Carousel, { 'aria-label': 'Test', type: 'infinite', reducedMotion: true }, () => [
                    h(Carousel.Track, null, slidesOf(4)),
                    h(Carousel.Dots, null, {
                        default: ({ index, active, count }: { index: number; active: boolean; count: number }) =>
                            `${index + 1}/${count}${active ? '*' : ''}`,
                    }),
                ]),
        })
        await nextTick()
        expect(dots().map((d) => d.textContent)).toEqual(['1/4*', '2/4', '3/4', '4/4'])
    })

    it('is translated with labels', async () => {
        await setup({
            type: 'infinite',
            labels: { dots: 'Choisir une diapositive', goTo: (index: number) => `Aller à la diapositive ${index}` },
        })
        expect(screen.getByRole('group', { name: 'Choisir une diapositive' })).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Aller à la diapositive 2' })).toBeInTheDocument()
    })

    it('has no axe violations', async () => {
        const { container } = await setup({ type: 'infinite' })
        expect((await axe(container)).violations).toHaveLength(0)
    })
})
