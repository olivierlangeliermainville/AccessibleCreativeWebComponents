import { render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { createRef } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Link } from './index'

describe('Link', () => {
    it('has no axe violations in every state', async () => {
        const { container } = render(
            <>
                <Link href="/a">Plain</Link>
                <Link href="/b" current>Current</Link>
                <Link href="https://example.com" newTab external>External</Link>
                <Link href="/c" disabled>Disabled</Link>
            </>
        )
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a real <a> with its href', () => {
        render(<Link href="/docs">Docs</Link>)
        const link = screen.getByRole('link', { name: 'Docs' })
        expect(link.tagName).toBe('A')
        expect(link).toHaveAttribute('href', '/docs')
        expect(link).not.toHaveAttribute('target')
    })

    it('marks the current page, or another kind of current', () => {
        render(
            <>
                <Link href="/a" current>Page</Link>
                <Link href="/b" current="step">Step</Link>
            </>
        )
        expect(screen.getByRole('link', { name: 'Page' })).toHaveAttribute('aria-current', 'page')
        expect(screen.getByRole('link', { name: 'Page' })).toHaveAttribute('data-current')
        expect(screen.getByRole('link', { name: 'Step' })).toHaveAttribute('aria-current', 'step')
    })

    it('opens in a new tab safely and says so', () => {
        render(<Link href="https://example.com" newTab>Example</Link>)
        const link = screen.getByRole('link', { name: 'Example (opens in a new tab)' })
        expect(link).toHaveAttribute('target', '_blank')
        expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })

    it('takes a translated new-tab label and keeps your own rel values', () => {
        render(
            <Link href="https://example.com" newTab newTabLabel="(nouvel onglet)" rel="sponsored" external>
                Exemple
            </Link>
        )
        const link = screen.getByRole('link', { name: 'Exemple (nouvel onglet)' })
        expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer external')
        expect(link).toHaveAttribute('data-external')
    })

    it('stays a readable link when disabled, but cannot be followed', () => {
        render(<Link href="/c" disabled>Checkout</Link>)
        const link = screen.getByRole('link', { name: 'Checkout' })
        expect(link).not.toHaveAttribute('href')
        expect(link).toHaveAttribute('aria-disabled', 'true')
        expect(link).toHaveAttribute('data-disabled')
    })

    it('forwards its ref and other props', () => {
        const ref = createRef<HTMLAnchorElement>()
        render(<Link ref={ref} href="/x" className="link" download>File</Link>)
        expect(ref.current).toBe(screen.getByRole('link'))
        expect(ref.current).toHaveClass('link')
        expect(ref.current).toHaveAttribute('download')
    })

    it('warns in development when the link has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(<Link href="/next"><svg aria-hidden="true" /></Link>)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockClear()
        render(<Link href="/next" aria-label="Next page"><svg aria-hidden="true" /></Link>)
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })
})
