import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Checkbox, groupChecked } from './index'

const toppings = ['Cheese', 'Olives', 'Basil']

function Group({ initial = [true, false, false] }: { initial?: boolean[] }) {
    const [values, setValues] = useState(initial)
    return (
        <fieldset>
            <legend>Toppings</legend>
            <label>
                <Checkbox checked={groupChecked(values)} onCheckedChange={(on) => setValues(values.map(() => on))} aria-controls="toppings" />
                All toppings
            </label>
            <div id="toppings">
                {toppings.map((name, i) => (
                    <label key={name}>
                        <Checkbox checked={values[i]} onCheckedChange={(on) => setValues(values.map((v, j) => (j === i ? on : v)))} />
                        {name}
                    </label>
                ))}
            </div>
        </fieldset>
    )
}

describe('Checkbox', () => {
    it('has no axe violations, mixed included', async () => {
        const { container } = render(<Group />)
        expect(screen.getByRole('checkbox', { name: 'All toppings' })).toBePartiallyChecked()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a native checkbox that toggles by click, label and Space', async () => {
        const user = userEvent.setup()
        const onCheckedChange = vi.fn()
        render(
            <label>
                <Checkbox name="terms" value="yes" onCheckedChange={onCheckedChange} />I agree
            </label>
        )
        const box = screen.getByRole('checkbox', { name: 'I agree' })
        expect(box).toHaveAttribute('type', 'checkbox')
        expect(box).toHaveAttribute('data-state', 'unchecked')
        await user.click(box)
        expect(box).toBeChecked()
        expect(box).toHaveAttribute('data-state', 'checked')
        await user.click(screen.getByText('I agree'))
        expect(box).not.toBeChecked()
        box.focus()
        await user.keyboard(' ')
        expect(box).toBeChecked()
        expect(onCheckedChange.mock.calls).toEqual([[true], [false], [true]])
    })

    it('drives a mixed parent from its children, and the parent sets them all', async () => {
        const user = userEvent.setup()
        render(<Group />)
        const all = screen.getByRole('checkbox', { name: 'All toppings' })
        expect(all).toHaveAttribute('data-state', 'mixed')
        // Mixed becomes checked
        await user.click(all)
        expect(all).toBeChecked()
        expect(all).not.toBePartiallyChecked()
        toppings.forEach((name) => expect(screen.getByRole('checkbox', { name })).toBeChecked())
        await user.click(all)
        toppings.forEach((name) => expect(screen.getByRole('checkbox', { name })).not.toBeChecked())
        await user.click(screen.getByRole('checkbox', { name: 'Olives' }))
        expect(all).toBePartiallyChecked()
        expect(all).not.toBeChecked()
    })

    it('starts mixed when uncontrolled, then follows clicks', async () => {
        const user = userEvent.setup()
        render(<Checkbox aria-label="Select all" defaultChecked="mixed" />)
        const box = screen.getByRole('checkbox')
        expect(box).toBePartiallyChecked()
        await user.click(box)
        expect(box).toBeChecked()
        expect(box).not.toBePartiallyChecked()
    })

    it('keeps a controlled value the parent does not change, mixed included', async () => {
        const user = userEvent.setup()
        render(<Checkbox aria-label="Fixed" checked="mixed" />)
        const box = screen.getByRole('checkbox')
        await user.click(box)
        await Promise.resolve()
        expect(box).toBePartiallyChecked()
        expect(box).not.toBeChecked()
    })

    it('submits like any checkbox and respects disabled', async () => {
        const user = userEvent.setup()
        const onCheckedChange = vi.fn()
        render(
            <form aria-label="Form">
                <Checkbox aria-label="Terms" name="terms" value="yes" defaultChecked />
                <Checkbox aria-label="Locked" disabled onCheckedChange={onCheckedChange} />
            </form>
        )
        expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('terms')).toBe('yes')
        await user.click(screen.getByRole('checkbox', { name: 'Locked' }))
        expect(onCheckedChange).not.toHaveBeenCalled()
    })

    it('warns in development when it has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(<Checkbox />)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockRestore()
    })
})

describe('groupChecked', () => {
    it('is true, false or mixed', () => {
        expect(groupChecked([])).toBe(false)
        expect(groupChecked([false, false])).toBe(false)
        expect(groupChecked([true, true])).toBe(true)
        expect(groupChecked([true, false])).toBe('mixed')
    })
})
