import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Menu, type MenuProps } from './index'
import { Dialog } from '../Dialog'

function setup(props: Omit<MenuProps, 'children'> = {}, onSelect = vi.fn()) {
    render(
        <>
            <Menu {...props}>
                <Menu.Trigger>Actions</Menu.Trigger>
                <Menu.Content>
                    <Menu.Item onSelect={() => onSelect('edit')}>Edit</Menu.Item>
                    <Menu.Item onSelect={() => onSelect('duplicate')}>Duplicate</Menu.Item>
                    <Menu.Item disabled onSelect={() => onSelect('archive')}>Archive</Menu.Item>
                    <Menu.Separator />
                    <Menu.Item onSelect={() => onSelect('delete')}>Delete</Menu.Item>
                    <Menu.Item onSelect={() => onSelect('download')}>Download</Menu.Item>
                </Menu.Content>
            </Menu>
            <button type="button">After</button>
            <p>Outside text</p>
        </>
    )
    return onSelect
}

const trigger = () => screen.getByRole('button', { name: 'Actions' })
const menu = () => screen.getByRole('menu', { hidden: true })
const item = (name: string) => screen.getByRole('menuitem', { name })

describe('Menu', () => {
    it('has no axe violations when closed or open', async () => {
        setup()
        // The rendered container, like the other tests (the whole body trips axe's page-level landmark rule)
        const container = document.body.firstElementChild as HTMLElement
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(trigger())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('starts closed, wired to its trigger', () => {
        setup()
        expect(menu()).not.toBeVisible()
        expect(trigger()).toHaveAttribute('aria-haspopup', 'menu')
        expect(trigger()).toHaveAttribute('aria-expanded', 'false')
        expect(trigger()).not.toHaveAttribute('aria-controls')
    })

    it('opens on click and focuses the first item', async () => {
        setup()
        await userEvent.setup().click(trigger())
        expect(screen.getByRole('menu', { name: 'Actions' })).toBeVisible()
        expect(trigger()).toHaveAttribute('aria-expanded', 'true')
        expect(trigger()).toHaveAttribute('aria-controls', menu().id)
        expect(item('Edit')).toHaveFocus()
    })

    it('opens with Enter, Space and Arrow Down on the first item, Arrow Up on the last', async () => {
        setup()
        const user = userEvent.setup()
        trigger().focus()
        await user.keyboard('{Enter}')
        expect(item('Edit')).toHaveFocus()
        await user.keyboard('{Escape}')
        await user.keyboard(' ')
        expect(item('Edit')).toHaveFocus()
        await user.keyboard('{Escape}')
        await user.keyboard('{ArrowDown}')
        expect(item('Edit')).toHaveFocus()
        await user.keyboard('{Escape}')
        await user.keyboard('{ArrowUp}')
        expect(item('Download')).toHaveFocus()
    })

    it('moves with arrows (wrapping), Home and End, including disabled items', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{ArrowDown}{ArrowDown}')
        expect(item('Archive')).toHaveFocus()
        expect(item('Archive')).toHaveAttribute('aria-disabled', 'true')
        await user.keyboard('{ArrowDown}')
        expect(item('Delete')).toHaveFocus()
        await user.keyboard('{End}{ArrowDown}')
        expect(item('Edit')).toHaveFocus()
        await user.keyboard('{ArrowUp}')
        expect(item('Download')).toHaveFocus()
        await user.keyboard('{Home}')
        expect(item('Edit')).toHaveFocus()
    })

    describe('typeahead', () => {
        it('jumps to the next item starting with the letter, cycling on repeats', async () => {
            setup()
            const user = userEvent.setup()
            await user.click(trigger())
            await user.keyboard('d')
            expect(item('Duplicate')).toHaveFocus()
            await user.keyboard('d')
            expect(item('Delete')).toHaveFocus()
            await user.keyboard('d')
            expect(item('Download')).toHaveFocus()
            await user.keyboard('d')
            expect(item('Duplicate')).toHaveFocus()
        })

        it('matches several letters typed quickly', async () => {
            setup()
            const user = userEvent.setup()
            await user.click(trigger())
            await user.keyboard('dow')
            expect(item('Download')).toHaveFocus()
        })

        it('starts a new search after a pause', async () => {
            vi.useFakeTimers({ shouldAdvanceTime: true })
            setup()
            const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
            await user.click(trigger())
            await user.keyboard('a')
            expect(item('Archive')).toHaveFocus()
            vi.advanceTimersByTime(600)
            await user.keyboard('e')
            expect(item('Edit')).toHaveFocus()
            vi.useRealTimers()
        })

        it('uses textValue when given', async () => {
            render(
                <Menu>
                    <Menu.Trigger>Open</Menu.Trigger>
                    <Menu.Content>
                        <Menu.Item>Cut</Menu.Item>
                        <Menu.Item textValue="Paste">📋 Paste ⌘V</Menu.Item>
                    </Menu.Content>
                </Menu>
            )
            const user = userEvent.setup()
            await user.click(screen.getByRole('button', { name: 'Open' }))
            await user.keyboard('p')
            expect(screen.getByRole('menuitem', { name: /Paste/ })).toHaveFocus()
        })
    })

    it('chooses an item with Enter, closes and gives focus back to the trigger', async () => {
        const onSelect = setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{ArrowDown}{Enter}')
        expect(onSelect).toHaveBeenCalledWith('duplicate')
        expect(menu()).not.toBeVisible()
        expect(trigger()).toHaveFocus()
    })

    it('chooses an item with Space or a click', async () => {
        const onSelect = setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard(' ')
        expect(onSelect).toHaveBeenLastCalledWith('edit')
        await user.click(trigger())
        await user.click(item('Delete'))
        expect(onSelect).toHaveBeenLastCalledWith('delete')
        expect(menu()).not.toBeVisible()
    })

    it('does nothing for disabled items', async () => {
        const onSelect = setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(item('Archive'))
        expect(onSelect).not.toHaveBeenCalled()
        expect(menu()).toBeVisible()
    })

    it('stays open when onSelect calls preventDefault', async () => {
        render(
            <Menu>
                <Menu.Trigger>Open</Menu.Trigger>
                <Menu.Content>
                    <Menu.Item onSelect={(e) => e.preventDefault()}>Stay</Menu.Item>
                </Menu.Content>
            </Menu>
        )
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: 'Open' }))
        await user.keyboard('{Enter}')
        expect(screen.getByRole('menu')).toBeVisible()
    })

    it('closes on Escape and gives focus back', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(menu()).not.toBeVisible()
        expect(trigger()).toHaveFocus()
    })

    it('closes on Tab and lets focus move on', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.tab()
        expect(menu()).not.toBeVisible()
        expect(trigger()).not.toHaveFocus()
    })

    it('closes on a click outside, without moving focus back', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(screen.getByRole('button', { name: 'After' }))
        expect(menu()).not.toBeVisible()
        expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()

        await user.click(trigger())
        await user.click(screen.getByText('Outside text'))
        expect(menu()).not.toBeVisible()
    })

    it('stays open on a click on a separator inside', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(screen.getByRole('separator'))
        expect(menu()).toBeVisible()
    })

    it('toggles closed when the trigger is clicked again', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(trigger())
        expect(menu()).not.toBeVisible()
    })

    it('focuses items on hover, so arrows continue from there', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.hover(item('Delete'))
        expect(item('Delete')).toHaveFocus()
        await user.keyboard('{ArrowDown}')
        expect(item('Download')).toHaveFocus()
    })

    it('renders link items as <a role="menuitem">', async () => {
        render(
            <Menu>
                <Menu.Trigger>Open</Menu.Trigger>
                <Menu.Content>
                    <Menu.Item href="#docs">Docs</Menu.Item>
                </Menu.Content>
            </Menu>
        )
        await userEvent.setup().click(screen.getByRole('button', { name: 'Open' }))
        const link = screen.getByRole('menuitem', { name: 'Docs' })
        expect(link.tagName).toBe('A')
        expect(link).toHaveAttribute('href', '#docs')
    })

    it('has checkbox items that toggle, with their state for a check mark', async () => {
        const onCheckedChange = vi.fn()
        render(
            <Menu>
                <Menu.Trigger>View</Menu.Trigger>
                <Menu.Content>
                    <Menu.CheckboxItem defaultChecked onCheckedChange={onCheckedChange}>
                        {({ checked }) => `${checked ? '✓ ' : ''}Show grid`}
                    </Menu.CheckboxItem>
                </Menu.Content>
            </Menu>
        )
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: 'View' }))
        const box = screen.getByRole('menuitemcheckbox', { name: /Show grid/ })
        expect(box).toHaveAttribute('aria-checked', 'true')
        expect(box).toHaveTextContent('✓ Show grid')
        await user.keyboard('{Enter}')
        expect(onCheckedChange).toHaveBeenCalledWith(false)
        await user.click(screen.getByRole('button', { name: 'View' }))
        expect(box).toHaveAttribute('aria-checked', 'false')
        expect(box).not.toHaveAttribute('data-checked')
    })

    it('works controlled', async () => {
        function Controlled() {
            const [open, setOpen] = useState(false)
            return (
                <>
                    <p>{open ? 'Is open' : 'Is closed'}</p>
                    <Menu open={open} onOpenChange={setOpen}>
                        <Menu.Trigger>Actions</Menu.Trigger>
                        <Menu.Content>
                            <Menu.Item>Edit</Menu.Item>
                        </Menu.Content>
                    </Menu>
                </>
            )
        }
        render(<Controlled />)
        const user = userEvent.setup()
        await user.click(trigger())
        expect(screen.getByText('Is open')).toBeInTheDocument()
        await user.keyboard('{Escape}')
        expect(screen.getByText('Is closed')).toBeInTheDocument()
    })

    it('closes only itself on Escape inside a dialog', async () => {
        render(
            <Dialog defaultOpen>
                <Dialog.Content aria-label="Settings">
                    <Menu>
                        <Menu.Trigger>Actions</Menu.Trigger>
                        <Menu.Content>
                            <Menu.Item>Edit</Menu.Item>
                        </Menu.Content>
                    </Menu>
                </Dialog.Content>
            </Dialog>
        )
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(screen.getByRole('menu', { hidden: true })).not.toBeVisible()
        expect(screen.getByRole('dialog')).toBeVisible()
        expect(trigger()).toHaveFocus()
    })
})
