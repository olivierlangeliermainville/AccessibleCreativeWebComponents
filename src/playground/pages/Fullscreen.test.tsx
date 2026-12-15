import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useRef } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FullscreenButton } from './Fullscreen'
import { useFullscreen } from './useFullscreen'

function Demo() {
    const ref = useRef<HTMLElement>(null)
    const active = useFullscreen(ref)
    return (
        <section ref={ref} aria-label="Demo" data-fullscreen={active || undefined}>
            <FullscreenButton target={ref} active={active} />
        </section>
    )
}

// jsdom has no Fullscreen API: this stands in for the browser's
function fakeFullscreen() {
    const shown: (Element | null)[] = [null] // the last one is full screen now
    const change = () => document.dispatchEvent(new Event('fullscreenchange'))
    Object.defineProperty(document, 'fullscreenEnabled', { configurable: true, value: true })
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, get: () => shown.at(-1) })
    const request = vi.fn(function (this: Element) {
        shown.push(this)
        change()
        return Promise.resolve()
    })
    HTMLElement.prototype.requestFullscreen = request
    // What the exit button and Esc do
    const leave = () => {
        shown.push(null)
        change()
    }
    document.exitFullscreen = vi.fn(() => {
        leave()
        return Promise.resolve()
    })
    return { request, leave }
}

afterEach(() => {
    // @ts-expect-error: removing the fakes
    delete document.fullscreenEnabled
    // @ts-expect-error: removing the fakes
    delete document.fullscreenElement
})

describe('FullscreenButton', () => {
    it('is left out where the browser can’t show an element full screen', () => {
        render(<Demo />)
        expect(screen.queryByRole('button')).not.toBeInTheDocument()
    })

    it('shows its target full screen and back, renaming itself to match', async () => {
        const user = userEvent.setup()
        const { request } = fakeFullscreen()
        render(<Demo />)
        const section = screen.getByRole('region', { name: 'Demo' })

        await user.click(screen.getByRole('button', { name: 'Full screen' }))
        expect(request.mock.contexts[0]).toBe(section)
        expect(section).toHaveAttribute('data-fullscreen')

        await user.click(screen.getByRole('button', { name: 'Exit full screen' }))
        expect(document.exitFullscreen).toHaveBeenCalled()
        expect(section).not.toHaveAttribute('data-fullscreen')
    })

    it('follows a full screen left with Esc', async () => {
        const { leave } = fakeFullscreen()
        render(<Demo />)
        await userEvent.setup().click(screen.getByRole('button', { name: 'Full screen' }))

        act(leave)
        expect(screen.getByRole('button', { name: 'Full screen' })).toBeInTheDocument()
    })
})
