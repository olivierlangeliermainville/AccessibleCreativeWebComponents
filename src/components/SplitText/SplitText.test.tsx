import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { SplitText } from './index'

const pieces = (container: HTMLElement) => Array.from(container.querySelectorAll<HTMLElement>('[aria-hidden="true"] .piece'))

describe('SplitText (React)', () => {
    it('has no axe violations', async () => {
        const { container } = render(<SplitText as="h2" text="Hello there" pieceClassName="piece" />)
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('gives screen readers the whole text once, and hides the pieces', () => {
        const { container } = render(<SplitText as="h2" text="Hello  there" pieceClassName="piece" />)
        const heading = container.querySelector('h2')!
        expect(heading.firstElementChild).toHaveTextContent('Hello there')
        expect(heading.lastElementChild).toHaveAttribute('aria-hidden', 'true')
    })

    it('splits by word with staggered delays', () => {
        const { container } = render(<SplitText text="One two three" step={50} start={100} pieceClassName="piece" />)
        const words = pieces(container)
        expect(words.map((w) => w.textContent)).toEqual(['One', 'two', 'three'])
        expect(words.map((w) => w.style.animationDelay)).toEqual(['100ms', '150ms', '200ms'])
        expect(container.querySelector('[aria-hidden="true"]')).toHaveTextContent('One two three')
    })

    it('splits by character, numbering across words', () => {
        const { container } = render(<SplitText text="Hi yo" by="chars" pieceClassName="piece" />)
        const chars = pieces(container)
        expect(chars.map((c) => c.textContent)).toEqual(['H', 'i', 'y', 'o'])
        expect(chars[3].style.animationDelay).toBe('45ms')
    })

    it('renders lines as plain words on the server', () => {
        const html = renderToString(<SplitText text="Two words" by="lines" pieceClassName="piece" />)
        expect(html).toContain('Two')
        expect(html).not.toContain('visibility')
    })
})
