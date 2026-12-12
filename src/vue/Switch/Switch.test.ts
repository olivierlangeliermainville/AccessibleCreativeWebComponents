import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { h, ref } from 'vue'
import { Switch } from './index'

describe('Switch (Vue)', () => {
    it('is a labelled switch that toggles by click, keys and label, with no axe violations', async () => {
        const user = userEvent.setup()
        const changes: boolean[] = []
        const { container } = render({
            render: () => [
                h('label', { for: 'wifi' }, 'Wi-Fi'),
                h(Switch, { id: 'wifi', 'onUpdate:checked': (v: boolean) => changes.push(v) }, () => h(Switch.Thumb, { class: 'thumb' })),
            ],
        })
        const control = screen.getByRole('switch', { name: 'Wi-Fi' })
        expect(control).toHaveAttribute('aria-checked', 'false')
        expect((await axe(container)).violations).toHaveLength(0)
        await user.click(control)
        expect(control).toBeChecked()
        expect(control.querySelector('.thumb')).toHaveAttribute('data-state', 'checked')
        await user.keyboard(' ')
        await user.keyboard('{Enter}')
        await user.click(screen.getByText('Wi-Fi'))
        expect(control).not.toBeChecked()
        expect(changes).toEqual([true, false, true, false])
    })

    it('works with v-model:checked and gives the slot { checked }', async () => {
        const user = userEvent.setup()
        const on = ref(true)
        render({
            render: () => [
                h(
                    Switch,
                    { 'aria-label': 'Dark mode', checked: on.value, 'onUpdate:checked': (v: boolean) => (on.value = v) },
                    { default: ({ checked }: { checked: boolean }) => h('span', { 'aria-hidden': 'true' }, checked ? '●' : '○') },
                ),
                h('p', on.value ? 'dark' : 'light'),
            ],
        })
        expect(screen.getByText('●')).toBeInTheDocument()
        await user.click(screen.getByRole('switch', { name: 'Dark mode' }))
        expect(screen.getByText('light')).toBeInTheDocument()
        expect(screen.getByText('○')).toBeInTheDocument()
    })

    it('respects disabled, preventDefault and forms', async () => {
        const user = userEvent.setup()
        const changes: boolean[] = []
        render({
            render: () =>
                h('form', { 'aria-label': 'Settings' }, [
                    h(Switch, { 'aria-label': 'Off limits', disabled: true, 'onUpdate:checked': (v: boolean) => changes.push(v) }),
                    h(Switch, { 'aria-label': 'Cancelled', onClick: (e: Event) => e.preventDefault() }),
                    h(Switch, { 'aria-label': 'Newsletter', name: 'newsletter', value: 'yes' }),
                ]),
        })
        await user.click(screen.getByRole('switch', { name: 'Off limits' }))
        await user.click(screen.getByRole('switch', { name: 'Cancelled' }))
        expect(changes).toEqual([])
        expect(screen.getByRole('switch', { name: 'Cancelled' })).not.toBeChecked()
        const form = screen.getByRole('form') as HTMLFormElement
        expect(new FormData(form).get('newsletter')).toBeNull()
        await user.click(screen.getByRole('switch', { name: 'Newsletter' }))
        expect(new FormData(form).get('newsletter')).toBe('yes')
    })

    it('warns in development when it has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(Switch)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockRestore()
    })
})
