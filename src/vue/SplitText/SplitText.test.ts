import { render } from '@testing-library/vue'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { SplitText } from './index'

const pieces = (container: Element) => Array.from(container.querySelectorAll<HTMLElement>('[aria-hidden="true"] .piece'))

describe('SplitText (Vue)', () => {
    it('has no axe violations', async () => {
        const { container } = render(SplitText, { props: { as: 'h2', text: 'Hello there', pieceClass: 'piece' } })
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('gives screen readers the whole text once, and hides the pieces', () => {
        const { container } = render(SplitText, { props: { as: 'h2', text: 'Hello  there', pieceClass: 'piece' } })
        const heading = container.querySelector('h2')!
        expect(heading.firstElementChild).toHaveTextContent('Hello there')
        expect(heading.lastElementChild).toHaveAttribute('aria-hidden', 'true')
    })

    it('splits by word with staggered delays', () => {
        const { container } = render(SplitText, { props: { text: 'One two three', step: 50, start: 100, pieceClass: 'piece' } })
        const words = pieces(container)
        expect(words.map((w) => w.textContent)).toEqual(['One', 'two', 'three'])
        expect(words.map((w) => w.style.animationDelay)).toEqual(['100ms', '150ms', '200ms'])
        expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('One two three')
    })

    it('splits by character, numbering across words', () => {
        const { container } = render(SplitText, { props: { text: 'Hi yo', by: 'chars', pieceClass: 'piece' } })
        const chars = pieces(container)
        expect(chars.map((c) => c.textContent)).toEqual(['H', 'i', 'y', 'o'])
        expect(chars[3].style.animationDelay).toBe('45ms')
    })

    it('renders lines as plain words on the server', async () => {
        const html = await renderToString(createSSRApp({ render: () => h(SplitText, { text: 'Two words', by: 'lines', pieceClass: 'piece' }) }))
        expect(html).toContain('Two')
        expect(html).not.toContain('visibility')
    })
})
