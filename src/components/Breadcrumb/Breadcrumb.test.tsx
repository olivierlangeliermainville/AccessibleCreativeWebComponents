import { render, screen, within } from '@testing-library/react'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { Breadcrumb } from './index'

const pages = [
    { href: '/', label: 'Home' },
    { href: '/docs', label: 'Docs' },
    { href: '/docs/tabs', label: 'Tabs' },
]

function setup(props: React.ComponentProps<typeof Breadcrumb> = {}, currentHref = true) {
    return render(
        <Breadcrumb separator="/" {...props}>
            {pages.map((page, i) => (
                <Breadcrumb.Item
                    key={page.href}
                    href={i === pages.length - 1 && !currentHref ? undefined : page.href}
                    current={i === pages.length - 1}
                >
                    {page.label}
                </Breadcrumb.Item>
            ))}
        </Breadcrumb>
    )
}

describe('Breadcrumb', () => {
    it('has no axe violations', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a nav named Breadcrumb around an ordered list', () => {
        setup()
        const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
        const list = within(nav).getByRole('list')
        expect(list.tagName).toBe('OL')
        expect(within(list).getAllByRole('listitem')).toHaveLength(3)
    })

    it('can be renamed', () => {
        setup({ 'aria-label': "Fil d'Ariane" })
        expect(screen.getByRole('navigation', { name: "Fil d'Ariane" })).toBeInTheDocument()
    })

    it('marks the current page as a link with aria-current', () => {
        setup()
        expect(screen.getByRole('link', { name: 'Tabs' })).toHaveAttribute('aria-current', 'page')
        expect(screen.getByRole('link', { name: 'Docs' })).not.toHaveAttribute('aria-current')
    })

    it('renders a current item without href as text', () => {
        setup({}, false)
        expect(screen.queryByRole('link', { name: 'Tabs' })).not.toBeInTheDocument()
        expect(screen.getByText('Tabs')).toHaveAttribute('aria-current', 'page')
    })

    it('puts hidden separators between items, not before the first', () => {
        const { container } = setup()
        const separators = container.querySelectorAll('[data-separator]')
        expect(separators).toHaveLength(2)
        separators.forEach((s) => expect(s).toHaveAttribute('aria-hidden', 'true'))
        expect(screen.getAllByRole('listitem')[0].querySelector('[data-separator]')).toBeNull()
    })

    it('has no separators unless asked, and passes classes through', () => {
        const { container } = render(
            <Breadcrumb className="crumbs" listClassName="flex">
                <Breadcrumb.Item href="/" className="crumb">Home</Breadcrumb.Item>
                <Breadcrumb.Item current>Here</Breadcrumb.Item>
            </Breadcrumb>
        )
        expect(container.querySelector('[data-separator]')).toBeNull()
        expect(screen.getByRole('navigation')).toHaveClass('crumbs')
        expect(screen.getByRole('list')).toHaveClass('flex')
        expect(screen.getByRole('link', { name: 'Home' })).toHaveClass('crumb')
    })
})
