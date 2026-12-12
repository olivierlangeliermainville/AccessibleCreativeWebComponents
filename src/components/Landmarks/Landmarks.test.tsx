import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { SkipLink, checkLandmarks } from './index'

function page(skipHref?: string) {
    return render(
        <>
            <SkipLink href={skipHref} className="skip" />
            <header>
                <nav aria-label="Main">
                    <a href="#a">One</a>
                    <a href="#b">Two</a>
                </nav>
            </header>
            <main id="main">
                <h1>Title</h1>
            </main>
        </>
    )
}

describe('SkipLink', () => {
    it('has no axe violations', async () => {
        const { container } = page()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is the first stop, hidden until focused, then shown with your styles', async () => {
        page()
        const link = screen.getByRole('link', { name: 'Skip to main content' })
        expect(link).toHaveAttribute('href', '#main')
        expect(link.style.position).toBe('absolute')
        await userEvent.setup().tab()
        expect(link).toHaveFocus()
        expect(link.style.position).toBe('')
        expect(link).toHaveClass('skip')
    })

    it('moves focus to the target, not just the scroll position', async () => {
        page()
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{Enter}')
        const main = screen.getByRole('main')
        expect(main).toHaveFocus()
        expect(main).toHaveAttribute('tabindex', '-1')
        await user.tab()
        expect(screen.getByRole('link', { name: 'One' })).not.toHaveFocus()
    })

    it('falls back to <main> when no element has the id', async () => {
        page('#nowhere')
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{Enter}')
        expect(screen.getByRole('main')).toHaveFocus()
    })

    it('can stay visible, and take its own text', () => {
        render(<SkipLink hideUntilFocused={false} href="#results">Skip to results</SkipLink>)
        const link = screen.getByRole('link', { name: 'Skip to results' })
        expect(link.style.position).toBe('')
    })
})

describe('checkLandmarks', () => {
    const check = (html: string) => {
        const root = document.createElement('div')
        root.innerHTML = html
        document.body.append(root)
        const problems = checkLandmarks(root, { warn: false })
        root.remove()
        return problems
    }

    it('passes a well-formed page', () => {
        expect(
            check(`
                <header><nav aria-label="Main"></nav></header>
                <main><article><header>Post header</header></article><section aria-label="Related"></section></main>
                <aside aria-label="Sidebar"></aside>
                <footer><nav aria-label="Footer"></nav></footer>`),
        ).toEqual([])
    })

    it('finds a missing main, and more than one', () => {
        expect(check('<div></div>')[0]).toMatch(/No main landmark/)
        expect(check('<main></main><div role="main"></div>')[0]).toMatch(/2 main landmarks/)
    })

    it('ignores hidden landmarks', () => {
        expect(check('<main></main><main hidden></main>')).toEqual([])
    })

    it('finds several top-level headers or footers', () => {
        const problems = check('<header></header><main></main><header></header><footer></footer>')
        expect(problems).toEqual([expect.stringMatching(/2 banner landmarks/)])
    })

    it('finds repeated landmarks without names, or with the same name', () => {
        expect(check('<main><nav></nav><nav aria-label="Pages"></nav></main>')).toEqual([
            expect.stringMatching(/2 navigation landmarks, and not all have a name/),
        ])
        expect(check('<main></main><nav aria-label="Menu"></nav><nav aria-label="menu"></nav>')).toEqual([
            expect.stringMatching(/share a name/),
        ])
    })

    it('reads names from aria-labelledby', () => {
        expect(
            check('<main></main><nav aria-labelledby="h1"><h2 id="h1">Pages</h2></nav><nav aria-labelledby="h2"><h2 id="h2">Posts</h2></nav>'),
        ).toEqual([])
    })

    it('finds a role="region" with no name', () => {
        expect(check('<main><div role="region"></div></main>')).toEqual([expect.stringMatching(/region \(div\) has no name/)])
    })

    it('warns in development by default', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const root = document.createElement('div')
        checkLandmarks(root)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('No main landmark'))
        warn.mockRestore()
    })
})
