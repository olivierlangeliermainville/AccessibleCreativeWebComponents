import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { Combobox } from './index'

const fruits = [
    { value: 'apple', label: 'Apple' },
    { value: 'apricot', label: 'Apricot' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry', disabled: true },
    { value: 'creme', label: 'Crème de cassis' },
]

const fruit = (props: Record<string, unknown> = {}) =>
    h(Combobox, props, () => [
        h(Combobox.Label, () => 'Fruit'),
        h(Combobox.Input, { placeholder: 'Search' }),
        h(Combobox.Trigger, () => '▾'),
        h(Combobox.Listbox, () => fruits.map((f) => h(Combobox.Option, { key: f.value, value: f.value, disabled: f.disabled }, () => f.label))),
        h(Combobox.Empty, () => 'No fruit found'),
    ])

const field = () => screen.getByRole('combobox', { name: 'Fruit' })
const shown = () => screen.queryAllByRole('option').map((option) => option.textContent)

describe('Combobox (Vue)', () => {
    it('filters as you type and says when nothing matches, with no axe violations', async () => {
        const user = userEvent.setup()
        const { container } = render({ render: () => fruit() })
        await nextTick()
        expect((await axe(container)).violations).toHaveLength(0)
        await user.type(field(), 'ap')
        expect(field()).toHaveAttribute('aria-expanded', 'true')
        expect(shown()).toEqual(['Apple', 'Apricot'])
        expect(field()).not.toHaveAttribute('aria-activedescendant')
        expect((await axe(container)).violations).toHaveLength(0)
        await user.clear(field())
        await user.type(field(), 'creme')
        expect(shown()).toEqual(['Crème de cassis'])
        await user.type(field(), 'zzz')
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByRole('status')).toHaveTextContent('No fruit found')
    })

    it('moves with arrows, skips disabled options, and chooses with Enter', async () => {
        const user = userEvent.setup()
        const value = ref<string | null>(null)
        render({ render: () => fruit({ value: value.value, 'onUpdate:value': (v: string | null) => (value.value = v) }) })
        await nextTick()
        field().focus()
        await user.keyboard('{ArrowDown}')
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Apple' }).id)
        await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Crème de cassis' }).id)
        await user.keyboard('{Enter}')
        expect(value.value).toBe('creme')
        expect(field()).toHaveValue('Crème de cassis')
        expect(field()).toHaveAttribute('aria-expanded', 'false')
        // Reopens on the chosen option, with every option shown
        await user.keyboard('{ArrowDown}')
        expect(shown()).toHaveLength(5)
        expect(field()).toHaveAttribute('aria-activedescendant', screen.getByRole('option', { name: 'Crème de cassis' }).id)
        await user.keyboard('{Escape}{Escape}')
        expect(field()).toHaveValue('')
        expect(value.value).toBeNull()
    })

    it('shows the default value, and chooses with the trigger and a click', async () => {
        const user = userEvent.setup()
        render({ render: () => fruit({ defaultValue: 'banana' }) })
        await nextTick()
        expect(field()).toHaveValue('Banana')
        await user.click(screen.getByRole('button', { name: 'Fruit', hidden: true }))
        expect(field()).toHaveFocus()
        expect(field()).toHaveAttribute('aria-expanded', 'true')
        await user.click(screen.getByRole('option', { name: 'Apricot' }))
        expect(field()).toHaveValue('Apricot')
        expect(field()).toHaveFocus()
    })

    it('puts the chosen text back when focus leaves, unless custom values are allowed', async () => {
        const user = userEvent.setup()
        const { unmount } = render({ render: () => [fruit({ defaultValue: 'apple' }), h('button', { type: 'button' }, 'Next')] })
        await nextTick()
        await user.clear(field())
        await user.type(field(), 'Ban')
        await user.tab()
        expect(field()).toHaveValue('Apple')
        unmount()

        render({ render: () => [fruit({ allowCustomValue: true }), h('button', { type: 'button' }, 'Next')] })
        await user.type(field(), 'Durian')
        await user.tab()
        expect(field()).toHaveValue('Durian')
    })

    it('works with v-model:input-value and filter false', async () => {
        const user = userEvent.setup()
        const text = ref('')
        render({ render: () => [fruit({ inputValue: text.value, 'onUpdate:inputValue': (t: string) => (text.value = t), filter: false }), h('p', `Text: ${text.value}`)] })
        await user.type(field(), 'zz')
        expect(screen.getByText('Text: zz')).toBeInTheDocument()
        expect(shown()).toHaveLength(5)
    })
})
