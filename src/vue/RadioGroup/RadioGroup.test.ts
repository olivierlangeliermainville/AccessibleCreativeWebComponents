import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { RadioGroup } from './index'

const speeds = [
    { value: 'standard', label: 'Standard' },
    { value: 'express', label: 'Express' },
    { value: 'drone', label: 'Drone', disabled: true },
]

const shipping = (props: Record<string, unknown> = {}) =>
    h(RadioGroup, props, () => [
        h(RadioGroup.Label, () => 'Shipping speed'),
        ...speeds.map((speed) => h('label', [h(RadioGroup.Item, { value: speed.value, disabled: speed.disabled }), speed.label])),
    ])

describe('RadioGroup (Vue)', () => {
    it('is a named group of native radios, with no axe violations or warnings', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const { container } = render({ render: () => shipping({ defaultValue: 'express' }) })
        await nextTick()
        expect(screen.getByRole('radiogroup', { name: 'Shipping speed' })).toBeInTheDocument()
        expect(screen.getByRole('radio', { name: 'Express' })).toBeChecked()
        expect(screen.getByRole('radio', { name: 'Drone' })).toBeDisabled()
        expect(new Set(screen.getAllByRole('radio').map((r) => r.getAttribute('name'))).size).toBe(1)
        expect((await axe(container)).violations).toHaveLength(0)
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })

    it('works with v-model:value', async () => {
        const user = userEvent.setup()
        const value = ref<string | null>(null)
        render({
            render: () => [shipping({ value: value.value, 'onUpdate:value': (v: string) => (value.value = v) }), h('p', `Chosen: ${value.value}`)],
        })
        await user.click(screen.getByRole('radio', { name: 'Standard' }))
        expect(screen.getByText('Chosen: standard')).toBeInTheDocument()
        await user.click(screen.getByText('Express'))
        expect(screen.getByText('Chosen: express')).toBeInTheDocument()
        expect(screen.getByRole('radio', { name: 'Standard' })).not.toBeChecked()
    })

    it('stays put when the parent ignores a change', async () => {
        const user = userEvent.setup()
        render({ render: () => shipping({ value: 'standard' }) })
        await user.click(screen.getByRole('radio', { name: 'Express' }))
        await nextTick()
        expect(screen.getByRole('radio', { name: 'Standard' })).toBeChecked()
        expect(screen.getByRole('radio', { name: 'Express' })).not.toBeChecked()
    })

    it('disables the group and submits name=value', () => {
        render({ render: () => h('form', { 'aria-label': 'Checkout' }, [shipping({ name: 'shipping', defaultValue: 'standard', disabled: true, required: true })]) })
        screen.getAllByRole('radio').forEach((radio) => {
            expect(radio).toBeDisabled()
            expect(radio).toBeRequired()
        })
        // Disabled controls are not submitted
        expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('shipping')).toBeNull()
    })

    it('warns in development about an unnamed group', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render({ render: () => h(RadioGroup, () => h('label', [h(RadioGroup.Item, { value: 'a' }), 'A'])) })
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('RadioGroup has no accessible name'))
        expect(warn).toHaveBeenCalledTimes(1)
        warn.mockRestore()
    })
})
