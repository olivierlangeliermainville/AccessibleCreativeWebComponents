import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { createSSRApp, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { Menu } from './index'
import { Dialog } from '../Dialog'

const items = (chosen: string[]) => [
    h(Menu.Item, { onSelect: () => chosen.push('edit') }, () => 'Edit'),
    h(Menu.Item, { onSelect: () => chosen.push('duplicate') }, () => 'Duplicate'),
    h(Menu.Item, { disabled: true, onSelect: () => chosen.push('archive') }, () => 'Archive'),
    h(Menu.Separator),
    h(Menu.Item, { onSelect: () => chosen.push('delete') }, () => 'Delete'),
    h(Menu.Item, { onSelect: () => chosen.push('download') }, () => 'Download'),
]

function setup(props: Record<string, unknown> = {}) {
    const chosen: string[] = []
    const result = render({
        render: () => [
            h(Menu, props, () => [h(Menu.Trigger, null, () => 'Actions'), h(Menu.Content, null, () => items(chosen))]),
            h('button', { type: 'button' }, 'After'),
            h('p', 'Outside text'),
        ],
    })
    return { ...result, chosen }
}

const trigger = () => screen.getByRole('button', { name: 'Actions' })
const menu = () => screen.getByRole('menu', { hidden: true })
const item = (name: string) => screen.getByRole('menuitem', { name })

describe('Menu (Vue)', () => {
    it('has no axe violations when closed or open', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(trigger())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('opens on click, named by the trigger, focusing the first item', async () => {
        setup()
        expect(menu()).not.toBeVisible()
        expect(trigger()).toHaveAttribute('aria-haspopup', 'menu')
        await userEvent.setup().click(trigger())
        expect(screen.getByRole('menu', { name: 'Actions' })).toBeVisible()
        expect(trigger()).toHaveAttribute('aria-expanded', 'true')
        expect(item('Edit')).toHaveFocus()
    })

    it('opens with Arrow Up on the last item', async () => {
        setup()
        trigger().focus()
        await userEvent.setup().keyboard('{ArrowUp}')
        expect(item('Download')).toHaveFocus()
    })

    it('moves with arrows (wrapping), Home and End, including disabled items', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{ArrowDown}{ArrowDown}')
        expect(item('Archive')).toHaveFocus()
        await user.keyboard('{End}{ArrowDown}')
        expect(item('Edit')).toHaveFocus()
        await user.keyboard('{ArrowUp}')
        expect(item('Download')).toHaveFocus()
        await user.keyboard('{Home}')
        expect(item('Edit')).toHaveFocus()
    })

    it('has typeahead that cycles on repeats and matches several letters', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('dd')
        expect(item('Delete')).toHaveFocus()
        await user.keyboard('{Escape}')
        await user.click(trigger())
        await user.keyboard('dow')
        expect(item('Download')).toHaveFocus()
    })

    it('chooses with Enter, closes and gives focus back; disabled items do nothing', async () => {
        const { chosen } = setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{ArrowDown}{Enter}')
        expect(chosen).toEqual(['duplicate'])
        expect(menu()).not.toBeVisible()
        expect(trigger()).toHaveFocus()

        await user.click(trigger())
        await user.click(item('Archive'))
        expect(chosen).toEqual(['duplicate'])
        expect(menu()).toBeVisible()
    })

    it('stays open when @select calls preventDefault', async () => {
        render({
            render: () =>
                h(Menu, null, () => [
                    h(Menu.Trigger, null, () => 'Open'),
                    h(Menu.Content, null, () => h(Menu.Item, { onSelect: (e: Event) => e.preventDefault() }, () => 'Stay')),
                ]),
        })
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: 'Open' }))
        await user.keyboard('{Enter}')
        expect(screen.getByRole('menu')).toBeVisible()
    })

    it('closes on Escape (focus back), Tab (focus moves on) and a click outside', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(menu()).not.toBeVisible()
        expect(trigger()).toHaveFocus()

        await user.click(trigger())
        await user.tab()
        expect(menu()).not.toBeVisible()
        expect(trigger()).not.toHaveFocus()

        await user.click(trigger())
        await user.click(screen.getByText('Outside text'))
        expect(menu()).not.toBeVisible()
    })

    it('focuses items on hover', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.hover(item('Delete'))
        expect(item('Delete')).toHaveFocus()
    })

    it('has link items and checkbox items with v-model:checked', async () => {
        const grid = ref(true)
        render({
            render: () =>
                h(Menu, null, () => [
                    h(Menu.Trigger, null, () => 'View'),
                    h(Menu.Content, null, () => [
                        h(Menu.Item, { href: '#docs' }, () => 'Docs'),
                        h(
                            Menu.CheckboxItem,
                            { checked: grid.value, 'onUpdate:checked': (v: boolean) => (grid.value = v) },
                            { default: ({ checked }: { checked: boolean }) => `${checked ? '✓ ' : ''}Show grid` },
                        ),
                    ]),
                ]),
        })
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: 'View' }))
        expect(screen.getByRole('menuitem', { name: 'Docs' }).tagName).toBe('A')
        const box = screen.getByRole('menuitemcheckbox', { name: /Show grid/ })
        expect(box).toHaveAttribute('aria-checked', 'true')
        expect(box).toHaveTextContent('✓ Show grid')
        await user.click(box)
        expect(grid.value).toBe(false)
        expect(box).toHaveAttribute('aria-checked', 'false')
    })

    it('works with v-model:open', async () => {
        const open = ref(false)
        render({
            render: () => [
                h('p', open.value ? 'Is open' : 'Is closed'),
                h(Menu, { open: open.value, 'onUpdate:open': (o: boolean) => (open.value = o) }, () => [
                    h(Menu.Trigger, null, () => 'Actions'),
                    h(Menu.Content, null, () => h(Menu.Item, null, () => 'Edit')),
                ]),
            ],
        })
        const user = userEvent.setup()
        await user.click(trigger())
        expect(screen.getByText('Is open')).toBeInTheDocument()
        expect(item('Edit')).toHaveFocus()
        await user.keyboard('{Escape}')
        expect(screen.getByText('Is closed')).toBeInTheDocument()
    })

    it('closes only itself on Escape inside a dialog', async () => {
        render({
            render: () =>
                h(Dialog, { defaultOpen: true }, () =>
                    h(Dialog.Content, { 'aria-label': 'Settings' }, () =>
                        h(Menu, null, () => [
                            h(Menu.Trigger, null, () => 'Actions'),
                            h(Menu.Content, null, () => h(Menu.Item, null, () => 'Edit')),
                        ]),
                    ),
                ),
        })
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(menu()).not.toBeVisible()
        expect(screen.getByRole('dialog')).toBeVisible()
    })

    it('renders on the server, closed', async () => {
        const warn = vi.spyOn(console, 'warn')
        const html = await renderToString(createSSRApp({ render: () => h(Menu, null, () => [h(Menu.Trigger, null, () => 'Actions'), h(Menu.Content, null, () => items([]))]) }))
        expect(html).toContain('aria-haspopup="menu"')
        expect(html).toMatch(/role="menu"[^>]*hidden/)
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })
})
