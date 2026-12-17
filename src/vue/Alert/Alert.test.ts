import { render, screen } from '@testing-library/vue'
import { axe } from 'jest-axe'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Alert, AlertClose, announce } from './index'
import { resetAnnouncer } from '../../components/Alert/announce'

beforeEach(() => {
    vi.useFakeTimers()
})
afterEach(() => {
    resetAnnouncer()
    vi.useRealTimers()
})

const tick = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await nextTick()
}

describe('Alert (Vue)', () => {
    it('has no axe violations', async () => {
        const { container } = render({ render: () => h(Alert, null, () => 'Payment failed') })
        await tick(100)
        vi.useRealTimers()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('mounts empty, then shows its message', async () => {
        render({ render: () => h(Alert, null, () => 'Payment failed') })
        const alert = screen.getByRole('alert')
        expect(alert).toBeEmptyDOMElement()
        await tick(100)
        expect(alert).toHaveTextContent('Payment failed')
    })

    it('renders at once with :delay-on-mount="false", and is a status when polite', () => {
        render({ render: () => h(Alert, { delayOnMount: false, politeness: 'polite', class: 'note' }, () => 'Saved') })
        expect(screen.getByRole('status')).toHaveTextContent('Saved')
        expect(screen.getByRole('status')).toHaveClass('note')
    })

    it('updates in place when its message changes', async () => {
        const error = ref('')
        render({ render: () => h(Alert, null, () => error.value) })
        await tick(100)
        error.value = 'Enter an email'
        await nextTick()
        expect(screen.getByRole('alert')).toHaveTextContent('Enter an email')
    })

    it('re-exports announce()', () => {
        announce('Added to cart')
        vi.advanceTimersByTime(100)
        expect(document.querySelector('[data-announcer="polite"]')).toHaveTextContent('Added to cart')
    })

    it('renders on the server: empty by default, with content when not delayed', async () => {
        const delayed = await renderToString(createSSRApp({ render: () => h(Alert, null, () => 'Later') }))
        expect(delayed).toMatch(/role="alert"[^>]*><\/div>/)
        const now = await renderToString(createSSRApp({ render: () => h(Alert, { delayOnMount: false }, () => 'Now') }))
        expect(now).toContain('Now')
    })
})

describe('Alert dismissal (Vue)', () => {
    it('dismisses itself after dismissAfter and emits dismiss', async () => {
        const onDismiss = vi.fn()
        render({ render: () => h(Alert, { dismissAfter: 1000, onDismiss }, () => 'Saved') })
        await tick(100)
        await tick(1000)
        await Promise.resolve()
        await nextTick()
        expect(onDismiss).toHaveBeenCalledWith('timeout')
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    it('dismisses with AlertClose and exposes data-state', async () => {
        const onDismissStart = vi.fn()
        render({ render: () => h(Alert, { onDismissStart }, () => ['Saved', h(AlertClose, null, () => 'Close')]) })
        await tick(100)
        const alert = screen.getByRole('alert')
        expect(alert).toHaveAttribute('data-state', 'open')
        screen.getByRole('button').click()
        expect(onDismissStart).toHaveBeenCalledWith('close')
        expect(alert).toHaveAttribute('data-dismiss-reason', 'close')
    })
})
