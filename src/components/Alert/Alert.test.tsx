import { act, fireEvent, render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { Alert, AlertClose, announce } from './index'
import { resetAnnouncer } from './announce'

beforeEach(() => {
    vi.useFakeTimers()
})
afterEach(() => {
    resetAnnouncer()
    vi.useRealTimers()
})

describe('Alert', () => {
    it('has no axe violations', async () => {
        const { container } = render(<Alert>Payment failed</Alert>)
        act(() => vi.advanceTimersByTime(100))
        vi.useRealTimers()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('mounts empty, then shows its message, so it is announced', () => {
        render(<Alert>Payment failed</Alert>)
        const alert = screen.getByRole('alert')
        expect(alert).toBeEmptyDOMElement()
        expect(alert).toHaveAttribute('aria-atomic', 'true')
        act(() => vi.advanceTimersByTime(100))
        expect(alert).toHaveTextContent('Payment failed')
    })

    it('renders at once with delayOnMount={false}', () => {
        render(<Alert delayOnMount={false}>Payment failed</Alert>)
        expect(screen.getByRole('alert')).toHaveTextContent('Payment failed')
    })

    it('is a polite status with politeness="polite"', () => {
        render(<Alert politeness="polite">Saved</Alert>)
        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('updates in place when its message changes', () => {
        function Form() {
            const [error, setError] = useState('')
            return (
                <>
                    <button type="button" onClick={() => setError('Enter an email')}>Submit</button>
                    <Alert>{error}</Alert>
                </>
            )
        }
        render(<Form />)
        act(() => vi.advanceTimersByTime(100))
        const alert = screen.getByRole('alert')
        expect(alert).toBeEmptyDOMElement()
        act(() => screen.getByRole('button').click())
        expect(alert).toHaveTextContent('Enter an email')
    })

    it('passes props to the region', () => {
        render(<Alert className="error" id="err">x</Alert>)
        expect(screen.getByRole('alert')).toHaveClass('error')
        expect(screen.getByRole('alert')).toHaveAttribute('id', 'err')
    })
})

describe('announce', () => {
    const region = (p: string) => document.querySelector(`[data-announcer="${p}"]`) as HTMLElement

    it('reads a message through a hidden polite region', () => {
        announce('Added to cart')
        const el = region('polite')
        expect(el).toHaveAttribute('role', 'status')
        expect(el).toHaveAttribute('aria-live', 'polite')
        expect(el.style.position).toBe('absolute')
        vi.advanceTimersByTime(100)
        expect(el).toHaveTextContent('Added to cart')
    })

    it('uses an assertive region when asked', () => {
        announce('Connection lost', { politeness: 'assertive' })
        vi.advanceTimersByTime(100)
        expect(region('assertive')).toHaveAttribute('role', 'alert')
        expect(region('assertive')).toHaveTextContent('Connection lost')
    })

    it('re-reads the same message by emptying the region first', () => {
        announce('Added to cart')
        vi.advanceTimersByTime(100)
        announce('Added to cart')
        expect(region('polite')).toBeEmptyDOMElement()
        vi.advanceTimersByTime(100)
        expect(region('polite')).toHaveTextContent('Added to cart')
    })

    it('reuses one region and clears the text afterwards', () => {
        announce('One')
        announce('Two')
        expect(document.querySelectorAll('[data-announcer="polite"]')).toHaveLength(1)
        vi.advanceTimersByTime(100)
        expect(region('polite')).toHaveTextContent('Two')
        vi.advanceTimersByTime(7000)
        expect(region('polite')).toBeEmptyDOMElement()
    })

    it('keeps the text with clearAfter: 0', () => {
        announce('Stays', { clearAfter: 0 })
        vi.advanceTimersByTime(60_000)
        expect(region('polite')).toHaveTextContent('Stays')
    })
})

describe('Alert dismissal', () => {
    it('dismisses itself after dismissAfter, then renders nothing', async () => {
        const onDismiss = vi.fn()
        render(<Alert dismissAfter={3000} onDismiss={onDismiss}>Saved</Alert>)
        act(() => vi.advanceTimersByTime(100))
        act(() => vi.advanceTimersByTime(2999))
        expect(onDismiss).not.toHaveBeenCalled()
        await act(async () => vi.advanceTimersByTime(1))
        expect(onDismiss).toHaveBeenCalledWith('timeout')
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('pauses the timer while hovered', async () => {
        const onDismiss = vi.fn()
        render(<Alert dismissAfter={1000} onDismiss={onDismiss}>Saved</Alert>)
        act(() => vi.advanceTimersByTime(100))
        fireEvent.pointerEnter(screen.getByRole('alert'))
        await act(async () => vi.advanceTimersByTime(5000))
        expect(onDismiss).not.toHaveBeenCalled()
        fireEvent.pointerLeave(screen.getByRole('alert'))
        await act(async () => vi.advanceTimersByTime(1000))
        expect(onDismiss).toHaveBeenCalledWith('timeout')
    })

    it('sets data-state="closing" before onDismiss', () => {
        const onDismissStart = vi.fn()
        render(<Alert dismissAfter={500} onDismissStart={onDismissStart}>Saved</Alert>)
        act(() => vi.advanceTimersByTime(100))
        const alert = screen.getByRole('alert')
        expect(alert).toHaveAttribute('data-state', 'open')
        act(() => vi.advanceTimersByTime(500))
        expect(onDismissStart).toHaveBeenCalledWith('timeout')
        expect(alert).toHaveAttribute('data-state', 'closing')
        expect(alert).toHaveAttribute('data-dismiss-reason', 'timeout')
    })

    it('dismisses with AlertClose', async () => {
        const onDismiss = vi.fn()
        render(<Alert onDismiss={onDismiss}>Saved <AlertClose>Close</AlertClose></Alert>)
        act(() => vi.advanceTimersByTime(100))
        await act(async () => screen.getByRole('button').click())
        expect(onDismiss).toHaveBeenCalledWith('close')
    })

    it('is dragged out in swipeDirection, and springs back when released short', async () => {
        const onDismiss = vi.fn()
        render(<Alert swipeDirection="right" onDismiss={onDismiss}>Saved</Alert>)
        act(() => vi.advanceTimersByTime(100))
        const alert = screen.getByRole('alert')
        expect(alert).toHaveAttribute('data-swipe-direction', 'right')
        const drag = (to: number, up = true) => {
            fireEvent.pointerDown(alert, { pointerId: 1, button: 0, clientX: 0, timeStamp: 0 })
            fireEvent.pointerMove(alert, { pointerId: 1, clientX: to, timeStamp: 1000 })
            expect(alert).toHaveAttribute('data-swiping')
            expect(alert.style.getPropertyValue('--alert-swipe-x')).toBe(`${to}px`)
            if (up) fireEvent.pointerUp(alert, { pointerId: 1, clientX: to, timeStamp: 1000 })
        }
        drag(30)
        expect(alert.style.getPropertyValue('--alert-swipe-x')).toBe('0px')
        expect(onDismiss).not.toHaveBeenCalled()
        drag(120, false)
        await act(async () => fireEvent.pointerUp(alert, { pointerId: 1, clientX: 120, timeStamp: 1000 }))
        expect(onDismiss).toHaveBeenCalledWith('swipe')
    })
})
