import { render, screen, within } from '@testing-library/vue'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Breadcrumb } from './index'

const pages = [
    { href: '/', label: 'Home' },
    { href: '/docs', label: 'Docs' },
    { href: '/docs/tabs', label: 'Tabs' },
]

const trail = (props: Record<string, unknown> = {}, slots: Record<string, unknown> = {}) =>
    h(Breadcrumb, { separator: '/', ...props }, {
        default: () =>
            pages.map((page, i) =>
                h(Breadcrumb.Item, { key: page.href, href: page.href, current: i === pages.length - 1 }, () => page.label),
            ),
        ...slots,
    })

describe('Breadcrumb (Vue)', () => {
    it('has no axe violations', async () => {
        const { container } = render({ render: () => trail() })
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a nav named Breadcrumb around an ordered list, with the current page marked', () => {
        render({ render: () => trail({ listClass: 'flex' }) })
        const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
        const list = within(nav).getByRole('list')
        expect(list.tagName).toBe('OL')
        expect(list).toHaveClass('flex')
        expect(within(list).getAllByRole('listitem')).toHaveLength(3)
        expect(screen.getByRole('link', { name: 'Tabs' })).toHaveAttribute('aria-current', 'page')
        expect(screen.getByRole('link', { name: 'Docs' })).not.toHaveAttribute('aria-current')
    })

    it('puts hidden separators between items, from the prop or the #separator slot', () => {
        const { container, unmount } = render({ render: () => trail() })
        expect(container.querySelectorAll('[data-separator]')).toHaveLength(2)
        expect(screen.getAllByRole('listitem')[0].querySelector('[data-separator]')).toBeNull()
        unmount()

        const slotted = render({ render: () => trail({ separator: undefined }, { separator: () => h('svg', { class: 'chevron' }) }) })
        expect(slotted.container.querySelectorAll('[data-separator] svg.chevron')).toHaveLength(2)
    })

    it('renders a current item without href as text', () => {
        render({
            render: () =>
                h(Breadcrumb, null, () => [
                    h(Breadcrumb.Item, { href: '/' }, () => 'Home'),
                    h(Breadcrumb.Item, { current: true }, () => 'Here'),
                ]),
        })
        expect(screen.queryByRole('link', { name: 'Here' })).not.toBeInTheDocument()
        expect(screen.getByText('Here')).toHaveAttribute('aria-current', 'page')
    })

    it('renders on the server', async () => {
        const html = await renderToString(createSSRApp({ render: () => trail() }))
        expect(html).toContain('aria-label="Breadcrumb"')
        expect(html).toContain('aria-current="page"')
    })
})
