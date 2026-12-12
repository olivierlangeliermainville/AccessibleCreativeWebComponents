import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { Button, ToggleButton, type ButtonExposed } from './index'

afterEach(() => {
    vi.restoreAllMocks()
})

const show = (node: () => ReturnType<typeof h>) => render({ render: node })

describe('Button (Vue)', () => {
    it('defaults to type="button"', () => {
        show(() => h(Button, null, () => 'Save'))
        expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
    })

    it('calls @click from mouse, Enter and Space', async () => {
        const onClick = vi.fn()
        const user = userEvent.setup()
        show(() => h(Button, { onClick }, () => 'Save'))
        await user.click(screen.getByRole('button'))
        await user.keyboard('{Enter}')
        await user.keyboard(' ')
        expect(onClick).toHaveBeenCalledTimes(3)
    })

    it('disabled uses the native attribute and leaves the tab order', async () => {
        const user = userEvent.setup()
        show(() => h(Button, { disabled: true }, () => 'Save'))
        const button = screen.getByRole('button')
        expect(button).toBeDisabled()
        expect(button).toHaveAttribute('data-disabled')
        await user.tab()
        expect(button).not.toHaveFocus()
    })

    it('focusableWhenDisabled stays focusable but blocks clicks', async () => {
        const onClick = vi.fn()
        const user = userEvent.setup()
        show(() => h(Button, { disabled: true, focusableWhenDisabled: true, onClick }, () => 'Save'))
        const button = screen.getByRole('button')
        expect(button).not.toBeDisabled()
        expect(button).toHaveAttribute('aria-disabled', 'true')
        await user.tab()
        expect(button).toHaveFocus()
        await user.keyboard('{Enter}')
        await user.click(button)
        expect(onClick).not.toHaveBeenCalled()
    })

    it('loading keeps focus, blocks clicks and form submission', async () => {
        const onSubmit = vi.fn((event: Event) => event.preventDefault())
        const user = userEvent.setup()
        show(() => h('form', { onSubmit }, [h(Button, { type: 'submit', loading: true }, () => 'Save')]))
        const button = screen.getByRole('button')
        expect(button).toHaveAttribute('aria-busy', 'true')
        expect(button).toHaveAttribute('aria-disabled', 'true')
        expect(button).toHaveAttribute('data-loading')
        await user.tab()
        expect(button).toHaveFocus()
        await user.keyboard('{Enter}')
        await user.click(button)
        expect(onSubmit).not.toHaveBeenCalled()
    })

    it('keeps focus when switching to loading after a click', async () => {
        const user = userEvent.setup()
        const Demo = defineComponent(() => {
            const loading = ref(false)
            return () => h(Button, { loading: loading.value, onClick: () => (loading.value = true) }, () => 'Save')
        })
        render(Demo)
        const button = screen.getByRole('button')
        await user.click(button)
        expect(button).toHaveAttribute('data-loading')
        expect(button).toHaveFocus()
    })

    it('announces loadingLabel in a status region', async () => {
        const { rerender } = render(Button, { props: { loadingLabel: 'Saving…' }, slots: { default: () => 'Save' } })
        expect(screen.getByRole('status')).toHaveTextContent('')
        await rerender({ loading: true, loadingLabel: 'Saving…' })
        expect(screen.getByRole('status')).toHaveTextContent('Saving…')
    })

    it('gives its state to the default slot, and as data attributes', () => {
        show(() =>
            h(Button, { loading: true }, {
                default: ({ loading }: { loading: boolean }) => (loading ? 'Saving' : 'Save'),
            }),
        )
        const button = screen.getByRole('button', { name: 'Saving' })
        expect(button).toHaveAttribute('data-loading')
    })

    it('passes class and style to the button', () => {
        show(() => h(Button, { class: 'primary', style: { opacity: 0.5 } }, () => 'Save'))
        const button = screen.getByRole('button')
        expect(button).toHaveClass('primary')
        expect(button).toHaveStyle({ opacity: '0.5' })
    })

    it('exposes the element on a template ref', async () => {
        const buttonRef = ref<ButtonExposed | null>(null)
        show(() => h(Button, { ref: buttonRef }, () => 'Save'))
        await nextTick()
        expect(buttonRef.value?.el).toBe(screen.getByRole('button'))
    })

    it('warns when there is no accessible name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        show(() => h(Button, null, () => h('svg', { 'aria-hidden': 'true' })))
        expect(warn).toHaveBeenCalled()
    })

    it('does not warn for an icon button with aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        show(() => h(Button, { 'aria-label': 'Close' }, () => h('svg', { 'aria-hidden': 'true' })))
        expect(warn).not.toHaveBeenCalled()
    })

    it('has no axe violations', async () => {
        const { container } = show(() =>
            h('div', [
                h(Button, null, () => 'Save'),
                h(Button, { disabled: true }, () => 'Save'),
                h(Button, { disabled: true, focusableWhenDisabled: true }, () => 'Save'),
                h(Button, { loading: true, loadingLabel: 'Saving…' }, () => 'Save'),
                h(ToggleButton, null, () => 'Bold'),
            ]),
        )
        expect((await axe(container)).violations).toHaveLength(0)
    })
})

describe('ToggleButton (Vue)', () => {
    it('toggles aria-pressed when uncontrolled, and emits update:pressed', async () => {
        const onUpdate = vi.fn()
        const user = userEvent.setup()
        show(() => h(ToggleButton, { 'onUpdate:pressed': onUpdate }, () => 'Bold'))
        const button = screen.getByRole('button', { name: 'Bold' })
        expect(button).toHaveAttribute('aria-pressed', 'false')
        await user.click(button)
        expect(button).toHaveAttribute('aria-pressed', 'true')
        expect(button).toHaveAttribute('data-pressed')
        expect(onUpdate).toHaveBeenLastCalledWith(true)
    })

    it('respects defaultPressed', () => {
        show(() => h(ToggleButton, { defaultPressed: true }, () => 'Bold'))
        expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    })

    it('follows the pressed prop when controlled', async () => {
        const onUpdate = vi.fn()
        const user = userEvent.setup()
        show(() => h(ToggleButton, { pressed: false, 'onUpdate:pressed': onUpdate }, () => 'Bold'))
        const button = screen.getByRole('button')
        await user.click(button)
        expect(onUpdate).toHaveBeenCalledWith(true)
        expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('works with v-model:pressed', async () => {
        const user = userEvent.setup()
        const pressed = ref(false)
        show(() =>
            h(ToggleButton, { pressed: pressed.value, 'onUpdate:pressed': (v: boolean) => (pressed.value = v) }, () => 'Bold'),
        )
        await user.click(screen.getByRole('button'))
        expect(pressed.value).toBe(true)
        expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    })

    it('does not toggle when disabled', async () => {
        const user = userEvent.setup()
        show(() => h(ToggleButton, { disabled: true, focusableWhenDisabled: true }, () => 'Bold'))
        const button = screen.getByRole('button')
        await user.click(button)
        expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('preventDefault in @click cancels the toggle', async () => {
        const user = userEvent.setup()
        show(() => h(ToggleButton, { onClick: (event: Event) => event.preventDefault() }, () => 'Bold'))
        const button = screen.getByRole('button')
        await user.click(button)
        expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('passes pressed to the default slot', () => {
        show(() =>
            h(ToggleButton, { defaultPressed: true }, {
                default: ({ pressed }: { pressed?: boolean }) => (pressed ? 'On' : 'Off'),
            }),
        )
        expect(screen.getByRole('button', { name: 'On' })).toBeInTheDocument()
    })
})
