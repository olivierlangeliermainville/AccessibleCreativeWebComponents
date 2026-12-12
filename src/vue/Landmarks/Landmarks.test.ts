import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { SkipLink, checkLandmarks } from './index'

const page = () =>
    render({
        render: () => [
            h(SkipLink, { class: 'skip' }),
            h('header', [h('nav', { 'aria-label': 'Main' }, [h('a', { href: '#a' }, 'One')])]),
            h('main', { id: 'main' }, [h('h1', 'Title')]),
        ],
    })

describe('SkipLink (Vue)', () => {
    it('has no axe violations', async () => {
        const { container } = page()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is hidden until focused, then moves focus to main', async () => {
        page()
        const link = screen.getByRole('link', { name: 'Skip to main content' })
        expect(link.style.position).toBe('absolute')
        const user = userEvent.setup()
        await user.tab()
        expect(link).toHaveFocus()
        expect(link.style.position).toBe('')
        expect(link).toHaveClass('skip')
        await user.keyboard('{Enter}')
        expect(screen.getByRole('main')).toHaveFocus()
    })

    it('takes its own text and target, and can stay visible', () => {
        render({ render: () => h(SkipLink, { href: '#results', hideUntilFocused: false }, () => 'Skip to results') })
        const link = screen.getByRole('link', { name: 'Skip to results' })
        expect(link).toHaveAttribute('href', '#results')
        expect(link.style.position).toBe('')
    })

    it('re-exports checkLandmarks()', () => {
        const root = document.createElement('div')
        root.innerHTML = '<main></main>'
        expect(checkLandmarks(root, { warn: false })).toEqual([])
    })

    it('renders on the server, hidden', async () => {
        const html = await renderToString(createSSRApp({ render: () => h(SkipLink) }))
        expect(html).toContain('href="#main"')
        expect(html).toContain('position:absolute')
    })
})
