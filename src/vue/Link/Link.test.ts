import { render, screen } from '@testing-library/vue'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Link } from './index'

describe('Link (Vue)', () => {
    it('has no axe violations in every state', async () => {
        const { container } = render({
            render: () => [
                h(Link, { href: '/a' }, () => 'Plain'),
                h(Link, { href: '/b', current: true }, () => 'Current'),
                h(Link, { href: 'https://example.com', newTab: true, external: true }, () => 'External'),
                h(Link, { href: '/c', disabled: true }, () => 'Disabled'),
            ],
        })
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('marks current, opens new tabs safely and says so', () => {
        render({
            render: () => [
                h(Link, { href: '/a', current: true }, () => 'Page'),
                h(Link, { href: '/b', current: 'step' }, () => 'Step'),
                h(Link, { href: 'https://example.com', newTab: true, rel: 'sponsored', class: 'ext' }, () => 'Example'),
            ],
        })
        expect(screen.getByRole('link', { name: 'Page' })).toHaveAttribute('aria-current', 'page')
        expect(screen.getByRole('link', { name: 'Step' })).toHaveAttribute('aria-current', 'step')
        const ext = screen.getByRole('link', { name: 'Example (opens in a new tab)' })
        expect(ext).toHaveAttribute('target', '_blank')
        expect(ext).toHaveAttribute('rel', 'sponsored noopener noreferrer')
        expect(ext).toHaveClass('ext')
    })

    it('stays a readable link when disabled, but cannot be followed', () => {
        render({ render: () => h(Link, { href: '/c', disabled: true }, () => 'Checkout') })
        const link = screen.getByRole('link', { name: 'Checkout' })
        expect(link).not.toHaveAttribute('href')
        expect(link).toHaveAttribute('aria-disabled', 'true')
    })

    it('warns in development when the link has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render({ render: () => h(Link, { href: '/next' }, () => h('svg', { 'aria-hidden': 'true' })) })
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockRestore()
    })

    it('renders on the server', async () => {
        const html = await renderToString(createSSRApp({ render: () => h(Link, { href: '/a', newTab: true }, () => 'A') }))
        expect(html).toContain('target="_blank"')
        expect(html).toContain('(opens in a new tab)')
    })
})
