import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { h, ref } from 'vue'
import { Menu, Menubar } from './index'

const actions: string[] = []

const editor = (sort: { value: string }) =>
    h(Menu, () => [
        h(Menu.Trigger, () => 'Actions'),
        h(Menu.Content, () => [
            h(Menu.Item, { onSelect: () => actions.push('new') }, () => 'New file'),
            h(Menu.Sub, () => [
                h(Menu.SubTrigger, () => 'Share'),
                h(Menu.Content, () => [
                    h(Menu.Item, { onSelect: () => actions.push('email') }, () => 'Email'),
                    h(Menu.Item, { onSelect: () => actions.push('link') }, () => 'Copy link'),
                ]),
            ]),
            h(Menu.Separator),
            h(Menu.RadioGroup, { 'aria-label': 'Sort by', value: sort.value, 'onUpdate:value': (v: string) => (sort.value = v) }, () => [
                h(Menu.RadioItem, { value: 'name' }, () => 'Name'),
                h(Menu.RadioItem, { value: 'date' }, () => 'Date'),
            ]),
        ]),
    ])

describe('Menu submenus and radio items (Vue)', () => {
    it('opens and closes a submenu by keyboard, with no axe violations', async () => {
        const user = userEvent.setup()
        const sort = ref('name')
        const { container } = render({ render: () => editor(sort) })
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        await user.keyboard('{ArrowDown}')
        const share = screen.getByRole('menuitem', { name: 'Share' })
        expect(share).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus()
        expect(share).toHaveAttribute('aria-expanded', 'true')
        expect((await axe(container)).violations).toHaveLength(0)
        await user.keyboard('{ArrowDown}')
        expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(share).toHaveFocus()
        expect(share).toHaveAttribute('aria-expanded', 'false')
        await user.keyboard('{Enter}{Escape}')
        expect(share).toHaveFocus()
        expect(screen.getByRole('menu', { name: 'Actions' })).toBeVisible()
    })

    it('choosing a submenu item closes everything; hover opens and sibling closes', async () => {
        const user = userEvent.setup()
        actions.length = 0
        const sort = ref('name')
        render({ render: () => editor(sort) })
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        const share = screen.getByRole('menuitem', { name: 'Share' })
        await user.hover(share)
        expect(share).toHaveAttribute('aria-expanded', 'true')
        await user.hover(screen.getByRole('menuitem', { name: 'New file' }))
        expect(share).toHaveAttribute('aria-expanded', 'false')
        await user.click(share)
        await user.click(screen.getByRole('menuitem', { name: 'Copy link' }))
        expect(actions).toEqual(['link'])
        expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus()
        expect(screen.getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-expanded', 'false')
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        expect(share).toHaveAttribute('aria-expanded', 'false')
    })

    it('radio items work with v-model:value', async () => {
        const user = userEvent.setup()
        const sort = ref('name')
        render({ render: () => [editor(sort), h('p', `Sorted by ${sort.value}`)] })
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        expect(screen.getByRole('group', { name: 'Sort by' })).toBeInTheDocument()
        expect(screen.getByRole('menuitemradio', { name: 'Name' })).toHaveAttribute('aria-checked', 'true')
        await user.click(screen.getByRole('menuitemradio', { name: 'Date' }))
        expect(screen.getByText('Sorted by date')).toBeInTheDocument()
    })
})

const app = () =>
    h(Menubar, { 'aria-label': 'Editor' }, () => [
        h(Menu, () => [h(Menu.Trigger, () => 'File'), h(Menu.Content, () => [h(Menu.Item, () => 'New'), h(Menu.Item, () => 'Open')])]),
        h(Menu, () => [
            h(Menu.Trigger, () => 'Edit'),
            h(Menu.Content, () => [
                h(Menu.Item, () => 'Undo'),
                h(Menu.Sub, () => [h(Menu.SubTrigger, () => 'Find'), h(Menu.Content, () => [h(Menu.Item, () => 'Find next')])]),
            ]),
        ]),
        h(Menu, () => [h(Menu.Trigger, () => 'View'), h(Menu.Content, () => [h(Menu.Item, () => 'Zoom in')])]),
    ])

describe('Menubar (Vue)', () => {
    it('is one tab stop with arrows between items, and no axe violations', async () => {
        const user = userEvent.setup()
        const { container } = render({ render: app })
        expect(screen.getByRole('menubar', { name: 'Editor' })).toBeInTheDocument()
        expect((await axe(container)).violations).toHaveLength(0)
        const [file, edit, view] = ['File', 'Edit', 'View'].map((name) => screen.getByRole('menuitem', { name }))
        expect(file).toHaveAttribute('tabindex', '0')
        expect(edit).toHaveAttribute('tabindex', '-1')
        await user.tab()
        expect(file).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(view).toHaveFocus()
        expect(view).toHaveAttribute('tabindex', '0')
        await user.keyboard('{Home}')
        expect(file).toHaveFocus()
        expect(file).toHaveAttribute('aria-expanded', 'false')
    })

    it('moves between open menus with Left/Right, and through submenus', async () => {
        const user = userEvent.setup()
        render({ render: app })
        await user.tab()
        await user.keyboard('{ArrowDown}')
        expect(screen.getByRole('menuitem', { name: 'New' })).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(screen.getByRole('menuitem', { name: 'Undo' })).toHaveFocus()
        expect(screen.getByRole('menuitem', { name: 'File' })).toHaveAttribute('aria-expanded', 'false')
        await user.keyboard('{ArrowDown}{ArrowRight}')
        expect(screen.getByRole('menuitem', { name: 'Find next' })).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(screen.getByRole('menuitem', { name: 'Zoom in' })).toHaveFocus()
        await user.keyboard('{Escape}')
        expect(screen.getByRole('menuitem', { name: 'View' })).toHaveFocus()
        expect(screen.getByRole('menuitem', { name: 'View' })).toHaveAttribute('aria-expanded', 'false')
    })

    it('switches menus on hover while one is open', async () => {
        const user = userEvent.setup()
        render({ render: app })
        await user.click(screen.getByRole('menuitem', { name: 'File' }))
        await user.hover(screen.getByRole('menuitem', { name: 'View' }))
        expect(screen.getByRole('menu', { name: 'View' })).toBeVisible()
        expect(screen.getByRole('menuitem', { name: 'File' })).toHaveAttribute('aria-expanded', 'false')
    })
})
