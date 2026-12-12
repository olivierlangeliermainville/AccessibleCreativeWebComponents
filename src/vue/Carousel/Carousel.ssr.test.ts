// @vitest-environment node
import { renderToString } from 'vue/server-renderer'
import { createSSRApp, h } from 'vue'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { Carousel } from './index'

// What the server sends before any JavaScript runs: no layout, no mounted hooks
function serverRender(props: Record<string, unknown> = {}, slides = 3, wrap = false) {
    const track = () =>
        h(Carousel.Track, null, () =>
            Array.from({ length: slides }, (_, i) => h(Carousel.Slide, { key: i }, () => `Slide ${i + 1}`)),
        )
    const app = createSSRApp({
        render: () =>
            h(Carousel, { 'aria-label': 'Test', ...props }, () => [
                wrap ? h('div', { class: 'frame' }, [track()]) : track(),
                h(Carousel.Prev),
                h(Carousel.Next),
                h(Carousel.Dots),
            ]),
    })
    return renderToString(app)
}
const count = (html: string, pattern: RegExp) => html.match(new RegExp(pattern, 'g'))?.length ?? 0

describe('Carousel on the server (Vue)', () => {
    afterEach(() => vi.restoreAllMocks())

    it('labels every slide', async () => {
        const html = await serverRender({ type: 'infinite' })
        for (const n of [1, 2, 3]) expect(html).toContain(`aria-label="${n} of 3"`)
    })

    it('renders the infinite copies', async () => {
        expect(count(await serverRender({ type: 'infinite' }), /data-carousel-clone[\s>]/)).toBeGreaterThan(0)
    })

    it('enables Prev and Next in infinite mode', async () => {
        expect(await serverRender({ type: 'infinite' })).not.toContain('aria-disabled="true"')
    })

    it('disables only Prev at the start in default mode', async () => {
        expect(count(await serverRender(), /aria-disabled="true"/)).toBe(1)
    })

    it('renders one dot per slide', async () => {
        expect(count(await serverRender({ type: 'infinite' }), /aria-label="Go to slide \d"/)).toBe(3)
    })

    it('finds the Track inside plain wrapper elements', async () => {
        expect(count(await serverRender({ type: 'infinite' }, 3, true), /aria-label="Go to slide \d"/)).toBe(3)
    })

    it('marks off-screen slides inert', async () => {
        expect(await serverRender({ type: 'infinite' })).toMatch(/inert/)
    })

    it('logs nothing', async () => {
        const error = vi.spyOn(console, 'error').mockImplementation(() => {})
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        await serverRender({ type: 'infinite', autoPlay: true, drag: true })
        expect(error).not.toHaveBeenCalled()
        expect(warn).not.toHaveBeenCalled()
    })
})
