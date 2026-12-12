import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { RadioGroup, type RadioGroupProps } from './index'

const speeds = [
    { value: 'standard', label: 'Standard' },
    { value: 'express', label: 'Express' },
    { value: 'drone', label: 'Drone', disabled: true },
    { value: 'pickup', label: 'Pickup' },
]

function Shipping(props: Partial<RadioGroupProps>) {
    return (
        <RadioGroup {...props}>
            <RadioGroup.Label>Shipping speed</RadioGroup.Label>
            {speeds.map((speed) => (
                <label key={speed.value}>
                    <RadioGroup.Item value={speed.value} disabled={speed.disabled} />
                    {speed.label}
                </label>
            ))}
        </RadioGroup>
    )
}

describe('RadioGroup', () => {
    it('has no axe violations', async () => {
        const { container } = render(<Shipping defaultValue="express" />)
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a named group of native radios sharing one name', () => {
        render(<Shipping defaultValue="express" />)
        expect(screen.getByRole('radiogroup', { name: 'Shipping speed' })).toBeInTheDocument()
        const radios = screen.getAllByRole('radio')
        expect(new Set(radios.map((r) => r.getAttribute('name'))).size).toBe(1)
        expect(screen.getByRole('radio', { name: 'Express' })).toBeChecked()
        expect(screen.getByRole('radio', { name: 'Express' })).toHaveAttribute('data-state', 'checked')
        expect(screen.getByRole('radio', { name: 'Drone' })).toBeDisabled()
    })

    it('chooses by click and label, and reports the value', async () => {
        const user = userEvent.setup()
        const onValueChange = vi.fn()
        render(<Shipping onValueChange={onValueChange} />)
        expect(screen.getAllByRole('radio').every((r) => !(r as HTMLInputElement).checked)).toBe(true)
        await user.click(screen.getByRole('radio', { name: 'Standard' }))
        await user.click(screen.getByText('Pickup'))
        expect(screen.getByRole('radio', { name: 'Pickup' })).toBeChecked()
        expect(screen.getByRole('radio', { name: 'Standard' })).not.toBeChecked()
        expect(onValueChange.mock.calls).toEqual([['standard'], ['pickup']])
    })

    it('moves and chooses with arrow keys, skipping disabled radios', async () => {
        const user = userEvent.setup()
        const onValueChange = vi.fn()
        render(<Shipping defaultValue="express" onValueChange={onValueChange} />)
        await user.tab()
        expect(screen.getByRole('radio', { name: 'Express' })).toHaveFocus()
        await user.keyboard('{ArrowDown}')
        expect(screen.getByRole('radio', { name: 'Pickup' })).toHaveFocus()
        expect(screen.getByRole('radio', { name: 'Pickup' })).toBeChecked()
        expect(onValueChange).toHaveBeenLastCalledWith('pickup')
    })

    it('can be controlled, and stays put when the parent ignores a change', async () => {
        const user = userEvent.setup()
        function Controlled() {
            const [value, setValue] = useState<string | null>('standard')
            return (
                <>
                    <Shipping value={value} onValueChange={setValue} />
                    <p>Chosen: {value}</p>
                </>
            )
        }
        const { unmount } = render(<Controlled />)
        await user.click(screen.getByRole('radio', { name: 'Express' }))
        expect(screen.getByText('Chosen: express')).toBeInTheDocument()
        unmount()

        render(<Shipping value="standard" />)
        await user.click(screen.getByRole('radio', { name: 'Express' }))
        expect(screen.getByRole('radio', { name: 'Standard' })).toBeChecked()
    })

    it('disables every radio from the group, and submits name=value', () => {
        const { unmount } = render(<Shipping disabled />)
        screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeDisabled())
        expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-disabled', 'true')
        unmount()

        render(
            <form aria-label="Checkout">
                <Shipping name="shipping" defaultValue="pickup" required />
            </form>
        )
        expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('shipping')).toBe('pickup')
        screen.getAllByRole('radio').forEach((radio) => expect(radio).toBeRequired())
    })

    it('can be named with aria-label', () => {
        render(
            <RadioGroup aria-label="Size">
                <label>
                    <RadioGroup.Item value="s" />
                    Small
                </label>
            </RadioGroup>
        )
        expect(screen.getByRole('radiogroup', { name: 'Size' })).toBeInTheDocument()
    })

    it('warns in development about an unnamed group or radio', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(
            <RadioGroup>
                <RadioGroup.Item value="a" />
            </RadioGroup>
        )
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('RadioGroup has no accessible name'))
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('radio "a" has no accessible name'))
        warn.mockClear()
        render(<Shipping />)
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })
})
