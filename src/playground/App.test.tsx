import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { afterEach, beforeAll, expect, it, vi } from 'vitest'
import { App } from './App'
import { components } from './registry'
import { navigate, paths } from './router'

beforeAll(() => {
    Object.defineProperty(HTMLElement.prototype, 'offsetWidth', { configurable: true, value: 100 })
    Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 300 })
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } })
})

afterEach(() => {
    cleanup()
    window.history.replaceState(null, '', '/')
})

const routes = [
    paths.home,
    paths.about,
    '/nowhere',
    ...components.flatMap((c) => [paths.component(c.slug), ...c.styles.map((s) => paths.style(c.slug, s.slug))]),
]

it.each(routes)('renders %s with one h1 and no React errors', (path) => {
    const error = vi.spyOn(console, 'error')
    window.history.replaceState(null, '', path)
    render(<App />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
})

it('gives every component at least one style', () => {
    for (const component of components) expect(component.styles.length, component.slug).toBeGreaterThan(0)
})

it.each([paths.home, paths.about, paths.style('button', 'neon'), paths.style('tabs', 'pills')])('has no axe violations on %s', async (path) => {
    window.history.replaceState(null, '', path)
    const { container } = render(<App />)
    expect((await axe(container)).violations).toEqual([])
})

it('navigates without reloading and moves focus to the new heading', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('link', { name: 'Button' }))
    expect(window.location.pathname).toBe('/components/button')
    expect(screen.getByRole('heading', { level: 1, name: 'Button' })).toHaveFocus()

    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Neon glow' }))
    expect(window.location.pathname).toBe('/components/button/neon')
    const sidebar = screen.getByRole('navigation', { name: 'Components' })
    expect(within(sidebar).getByRole('link', { name: 'Neon glow' })).toHaveAttribute('aria-current', 'page')

    act(() => navigate(paths.about))
    expect(screen.getByRole('heading', { level: 1, name: 'About' })).toHaveFocus()
})
