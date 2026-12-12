import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Combobox, type ComboboxProps } from './index'

const fruits = [
    { value: 'apple', label: 'Apple' },
    { value: 'apricot', label: 'Apricot' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry', disabled: true },
    { value: 'creme', label: 'Crème de cassis' },
]

function Fruit(props: Partial<ComboboxProps>) {
    return (
        <Combobox {...props}>
            <Combobox.Label>Fruit</Combobox.Label>
            <Combobox.Input placeholder="Search" />
            <Combobox.Trigger>▾</Combobox.Trigger>
            <Combobox.Listbox>
                {fruits.map((fruit) => (
                    <Combobox.Option key={fruit.value} value={fruit.value} disabled={fruit.disabled}>
                        {fruit.label}
                    </Combobox.Option>
                ))}
            </Combobox.Listbox>
            <Combobox.Empty>No fruit found</Combobox.Empty>
        </Combobox>
    )
}

const field = () => screen.getByRole('combobox', { name: 'Fruit' })
const shown = () => screen.queryAllByRole('option').map((option) => option.textContent)

describe('Combobox', () => {
    it('has no axe violations, closed or open', async () => {
        const user = userEvent.setup()
        const { container } = render(<Fruit />)
        expect((await axe(container)).violations).toHaveLength(0)
        await user.click(field())
        await user.keyboard('{ArrowDown}')
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a labelled combobox field, closed at first', () => {
        render(<Fruit />)
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        expect(field()).toHaveAttribute('aria-autocomplete', 'list')
        expect(field()).toHaveAttribute('autocomplete', 'off')
        expect(screen.queryByRole('listbox')).toBeNull()
        expect(screen.getByRole('button', { name: 'Fruit', hidden: true })).toHaveAttribute('tabindex', '-1')
    })

    it('filters as you type, ignoring case and accents, and says when nothing matches', async () => {
        const user = userEvent.setup()
        render(<Fruit />)
        await user.type(field(), 'ap')
        expect(field()).toHaveAttribute('aria-expanded', 'true')
        expect(shown()).toEqual(['Apple', 'Apricot'])
        // Typing doesn't highlight anything (manual selection)
        expect(field()).not.toHaveAttribute('aria-activedescendant')
        await user.clear(field())
        await user.type(field(), 'CREME')
        expect(shown()).toEqual(['Crème de cassis'])
        await user.type(field(), 'zzz')
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByRole('status')).toHaveTextContent('No fruit found')
    })

    it('moves the highlight with arrows, skipping disabled options, and chooses with Enter', async () => {
        const user = userEvent.setup()
        const onValueChange = vi.fn()
        render(<Fruit onValueChange={onValueChange} />)
        field().focus()
        await user.keyboard('{ArrowDown}')
        expect(screen.getByRole('listbox', { name: 'Fruit' })).toBeVisible()
        const first = screen.getByRole('option', { name: 'Apple' })
        expect(field()).toHaveAttribute('aria-activedescendant', first.id)
        expect(first).toHaveAttribute('aria-selected', 'true')
        await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
        // Cherry is disabled: Banana, then Crème
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Crème de cassis' }).id)
        await user.keyboard('{ArrowDown}')
        expect(field()).toHaveAttribute('aria-activedescendant', first.id)
        await user.keyboard('{ArrowUp}{Enter}')
        expect(onValueChange).toHaveBeenCalledWith('creme')
        expect(field()).toHaveValue('Crème de cassis')
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        expect(field()).toHaveFocus()
    })

    it('reopens on the chosen option, showing every option', async () => {
        const user = userEvent.setup()
        render(<Fruit defaultValue="banana" />)
        expect(field()).toHaveValue('Banana')
        field().focus()
        await user.keyboard('{ArrowDown}')
        expect(shown()).toHaveLength(5)
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Banana' }).id)
        expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute('data-selected')
    })

    it('Up opens on the last option; Alt+Down opens without a highlight', async () => {
        const user = userEvent.setup()
        render(<Fruit />)
        field().focus()
        await user.keyboard('{ArrowUp}')
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Crème de cassis' }).id)
        await user.keyboard('{Escape}')
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        await user.keyboard('{Alt>}{ArrowDown}{/Alt}')
        expect(field()).toHaveAttribute('aria-expanded', 'true')
        expect(field()).not.toHaveAttribute('aria-activedescendant')
    })

    it('Escape closes, then clears the field and the choice', async () => {
        const user = userEvent.setup()
        const onValueChange = vi.fn()
        render(<Fruit defaultValue="apple" onValueChange={onValueChange} />)
        field().focus()
        await user.keyboard('{ArrowDown}{Escape}')
        expect(field()).toHaveValue('Apple')
        await user.keyboard('{Escape}')
        expect(field()).toHaveValue('')
        expect(onValueChange).toHaveBeenCalledWith(null)
    })

    it('chooses with a click and the trigger toggles the list, keeping focus in the field', async () => {
        const user = userEvent.setup()
        render(<Fruit />)
        const trigger = screen.getByRole('button', { name: 'Fruit', hidden: true })
        await user.click(trigger)
        expect(field()).toHaveFocus()
        expect(field()).toHaveAttribute('aria-expanded', 'true')
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
        await user.hover(screen.getByRole('option', { name: 'Banana' }))
        expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute('data-highlighted')
        await user.click(screen.getByRole('option', { name: 'Banana' }))
        expect(field()).toHaveValue('Banana')
        expect(field()).toHaveFocus()
        await user.click(trigger)
        await user.click(trigger)
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        // Disabled options can't be chosen
        await user.click(trigger)
        await user.click(screen.getByRole('option', { name: 'Cherry' }))
        expect(field()).toHaveValue('Banana')
    })

    it('puts the chosen text back when focus leaves, unless custom values are allowed', async () => {
        const user = userEvent.setup()
        const { unmount } = render(
            <>
                <Fruit defaultValue="apple" />
                <button type="button">Next</button>
            </>
        )
        await user.clear(field())
        await user.type(field(), 'Ban')
        await user.tab()
        expect(field()).toHaveValue('Apple')
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        unmount()

        render(
            <>
                <Fruit allowCustomValue />
                <button type="button">Next</button>
            </>
        )
        await user.type(field(), 'Durian')
        await user.tab()
        expect(field()).toHaveValue('Durian')
    })

    it('can be controlled, with your own filtering', async () => {
        const user = userEvent.setup()
        function Controlled() {
            const [value, setValue] = useState<string | null>(null)
            const [text, setText] = useState('')
            return (
                <>
                    <Fruit value={value} onValueChange={setValue} inputValue={text} onInputValueChange={setText} filter={false} />
                    <p>
                        {value ?? 'none'} / {text}
                    </p>
                </>
            )
        }
        render(<Controlled />)
        await user.type(field(), 'zz')
        // filter={false}: every option stays
        expect(shown()).toHaveLength(5)
        expect(screen.getByText('none / zz')).toBeInTheDocument()
        await user.keyboard('{ArrowDown}{Enter}')
        expect(screen.getByText('apple / Apple')).toBeInTheDocument()
    })

    it('warns in development when an option has no text', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(
            <Combobox>
                <Combobox.Input aria-label="Icon" />
                <Combobox.Listbox aria-label="Icons">
                    <Combobox.Option value="star">
                        <span>★</span>
                    </Combobox.Option>
                </Combobox.Listbox>
            </Combobox>
        )
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('"star" has no text'))
        warn.mockRestore()
    })
})
