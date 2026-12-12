// @vitest-environment node
import { renderToString } from 'react-dom/server'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { Carousel } from './index'

// What the server sends before any JavaScript runs: no layout, no effects
function serverRender(props: Record<string, unknown> = {}, slides = 3, wrap = false) {
    const track = (
        <Carousel.Track>
            {Array.from({ length: slides }, (_, i) => (
                <Carousel.Slide key={i}>Slide {i + 1}</Carousel.Slide>
            ))}
        </Carousel.Track>
    )
    return renderToString(
        <Carousel aria-label="Test" {...(props as object)}>
            {wrap ? <div className="frame">{track}</div> : track}
            <Carousel.Prev />
            <Carousel.Next />
            <Carousel.Dots />
        </Carousel>
    )
}
const count = (html: string, pattern: RegExp) => html.match(new RegExp(pattern, 'g'))?.length ?? 0

describe('Carousel on the server', () => {
    afterEach(() => vi.restoreAllMocks())

    it('labels every slide', () => {
        const html = serverRender({ type: 'infinite' })
        for (const n of [1, 2, 3]) expect(html).toContain(`aria-label="${n} of 3"`)
    })

    it('renders the infinite copies', () => {
        expect(count(serverRender({ type: 'infinite' }), /data-carousel-clone=""/)).toBeGreaterThan(0)
    })

    it('enables Prev and Next in infinite mode', () => {
        expect(serverRender({ type: 'infinite' })).not.toContain('aria-disabled="true"')
    })

    it('disables only Prev at the start in default mode', () => {
        expect(count(serverRender(), /aria-disabled="true"/)).toBe(1)
    })

    it('renders one dot per slide', () => {
        expect(count(serverRender({ type: 'infinite' }), /aria-label="Go to slide \d"/)).toBe(3)
    })

    it('finds the Track inside plain wrapper elements', () => {
        expect(count(serverRender({ type: 'infinite' }, 3, true), /aria-label="Go to slide \d"/)).toBe(3)
    })

    it('logs nothing (React 18 warns about useLayoutEffect on the server)', () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {})
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        serverRender({ type: 'infinite', autoPlay: true, drag: true })
        expect(error).not.toHaveBeenCalled()
        expect(warn).not.toHaveBeenCalled()
    })
})
