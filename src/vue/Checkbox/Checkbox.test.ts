import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { Checkbox, groupChecked } from './index'

const toppings = ['Cheese', 'Olives', 'Basil']

const Group = defineComponent({
    setup() {
        const values = ref([true, false, false])
        return () =>
            h('fieldset', [
                h('legend', 'Toppings'),
                h('label', [
                    h(Checkbox, {
                        checked: groupChecked(values.value),
                        'onUpdate:checked': (on: boolean) => (values.value = values.value.map(() => on)),
                    }),
                    'All toppings',
                ]),
                ...toppings.map((name, i) =>
                    h('label', [
                        h(Checkbox, {
                            checked: values.value[i],
                            'onUpdate:checked': (on: boolean) => (values.value = values.value.map((v, j) => (j === i ? on : v))),
                        }),
                        name,
                    ]),
                ),
            ])
    },
})

describe('Checkbox (Vue)', () => {
    it('drives a mixed parent from its children, with no axe violations', async () => {
        const user = userEvent.setup()
        const { container } = render(Group)
        const all = screen.getByRole('checkbox', { name: 'All toppings' })
        expect(all).toBePartiallyChecked()
        expect(all).toHaveAttribute('data-state', 'mixed')
        expect((await axe(container)).violations).toHaveLength(0)
        await user.click(all)
        expect(all).toBeChecked()
        expect(all).not.toBePartiallyChecked()
        toppings.forEach((name) => expect(screen.getByRole('checkbox', { name })).toBeChecked())
        await user.click(screen.getByRole('checkbox', { name: 'Olives' }))
        expect(all).toBePartiallyChecked()
        expect(all).not.toBeChecked()
    })

    it('works uncontrolled, starting mixed', async () => {
        const user = userEvent.setup()
        const changes: boolean[] = []
        render(Checkbox, { props: { defaultChecked: 'mixed', 'onUpdate:checked': (v: boolean) => changes.push(v) }, attrs: { 'aria-label': 'Select all' } })
        const box = screen.getByRole('checkbox', { name: 'Select all' })
        expect(box).toBePartiallyChecked()
        await user.click(box)
        await user.click(box)
        expect(box).not.toBeChecked()
        expect(changes).toEqual([true, false])
    })

    it('keeps a controlled value the parent does not change', async () => {
        const user = userEvent.setup()
        render(Checkbox, { props: { checked: 'mixed' }, attrs: { 'aria-label': 'Fixed' } })
        await user.click(screen.getByRole('checkbox'))
        await nextTick()
        expect(screen.getByRole('checkbox')).toBePartiallyChecked()
        expect(screen.getByRole('checkbox')).not.toBeChecked()
    })

    it('submits like any checkbox', () => {
        render({ render: () => h('form', { 'aria-label': 'Form' }, [h(Checkbox, { 'aria-label': 'Terms', name: 'terms', value: 'yes', defaultChecked: true })]) })
        expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('terms')).toBe('yes')
    })

    it('warns in development when it has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(Checkbox)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockRestore()
    })
})
