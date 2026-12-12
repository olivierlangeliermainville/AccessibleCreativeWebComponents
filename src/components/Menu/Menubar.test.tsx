import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Menu, Menubar } from './index'

function Editor({ onAction = () => {} }: { onAction?: (name: string) => void }) {
    const [sort, setSort] = useState('name')
    return (
        <>
            <Menu>
                <Menu.Trigger>Actions</Menu.Trigger>
                <Menu.Content>
                    <Menu.Item onSelect={() => onAction('new')}>New file</Menu.Item>
                    <Menu.Sub>
                        <Menu.SubTrigger>Share</Menu.SubTrigger>
                        <Menu.Content>
                            <Menu.Item onSelect={() => onAction('email')}>Email</Menu.Item>
                            <Menu.Item onSelect={() => onAction('link')}>Copy link</Menu.Item>
                        </Menu.Content>
                    </Menu.Sub>
                    <Menu.Separator />
                    <Menu.RadioGroup aria-label="Sort by" value={sort} onValueChange={setSort}>
                        <Menu.RadioItem value="name">Name</Menu.RadioItem>
                        <Menu.RadioItem value="date">Date</Menu.RadioItem>
                    </Menu.RadioGroup>
                </Menu.Content>
            </Menu>
            <p>Sorted by {sort}</p>
        </>
    )
}

describe('Menu submenus and radio items', () => {
    it('has no axe violations with a submenu open', async () => {
        const user = userEvent.setup()
        const { container } = render(<Editor />)
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        await user.click(screen.getByRole('menuitem', { name: 'Share' }))
        expect(screen.getByRole('menu', { name: 'Share' })).toBeVisible()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('opens a submenu with Right Arrow and closes it with Left Arrow or Escape', async () => {
        const user = userEvent.setup()
        render(<Editor />)
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        await user.keyboard('{ArrowDown}')
        const share = screen.getByRole('menuitem', { name: 'Share' })
        expect(share).toHaveFocus()
        expect(share).toHaveAttribute('aria-haspopup', 'menu')
        expect(share).toHaveAttribute('aria-expanded', 'false')
        await user.keyboard('{ArrowRight}')
        expect(share).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus()
        // Arrows stay inside the submenu
        await user.keyboard('{ArrowDown}')
        expect(screen.getByRole('menuitem', { name: 'Copy link' })).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(share).toHaveFocus()
        expect(share).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByRole('menu', { name: 'Actions' })).toBeVisible()
        await user.keyboard('{Enter}')
        expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus()
        await user.keyboard('{Escape}')
        expect(share).toHaveFocus()
        expect(screen.getByRole('menu', { name: 'Actions' })).toBeVisible()
    })

    it('choosing a submenu item closes every menu and returns focus to the trigger', async () => {
        const user = userEvent.setup()
        const onAction = vi.fn()
        render(<Editor onAction={onAction} />)
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        await user.click(screen.getByRole('menuitem', { name: 'Share' }))
        await user.click(screen.getByRole('menuitem', { name: 'Copy link' }))
        expect(onAction).toHaveBeenCalledWith('link')
        expect(screen.getByRole('button', { name: 'Actions' })).toHaveFocus()
        expect(screen.getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-expanded', 'false')
        // Reopening starts with the submenu closed
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveAttribute('aria-expanded', 'false')
    })

    it('opens a submenu on hover without moving focus into it, and closes it on moving to a sibling', async () => {
        const user = userEvent.setup()
        render(<Editor />)
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        const share = screen.getByRole('menuitem', { name: 'Share' })
        await user.hover(share)
        expect(share).toHaveFocus()
        expect(share).toHaveAttribute('aria-expanded', 'true')
        await user.hover(screen.getByRole('menuitem', { name: 'Email' }))
        expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus()
        expect(share).toHaveAttribute('aria-expanded', 'true')
        await user.hover(screen.getByRole('menuitem', { name: 'New file' }))
        expect(share).toHaveAttribute('aria-expanded', 'false')
    })

    it('Tab in a submenu closes every menu', async () => {
        const user = userEvent.setup()
        render(
            <>
                <Editor />
                <button type="button">After</button>
            </>
        )
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        await user.click(screen.getByRole('menuitem', { name: 'Share' }))
        await user.tab()
        expect(screen.getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-expanded', 'false')
    })

    it('radio items show and change the one choice', async () => {
        const user = userEvent.setup()
        render(<Editor />)
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        expect(screen.getByRole('group', { name: 'Sort by' })).toBeInTheDocument()
        expect(screen.getByRole('menuitemradio', { name: 'Name' })).toHaveAttribute('aria-checked', 'true')
        expect(screen.getByRole('menuitemradio', { name: 'Date' })).toHaveAttribute('aria-checked', 'false')
        await user.click(screen.getByRole('menuitemradio', { name: 'Date' }))
        expect(screen.getByText('Sorted by date')).toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: 'Actions' }))
        expect(screen.getByRole('menuitemradio', { name: 'Date' })).toHaveAttribute('data-checked')
        // Radio items are part of the menu's arrow order
        await user.keyboard('{End}')
        expect(screen.getByRole('menuitemradio', { name: 'Date' })).toHaveFocus()
    })
})

function App() {
    return (
        <Menubar aria-label="Editor">
            <Menu>
                <Menu.Trigger>File</Menu.Trigger>
                <Menu.Content>
                    <Menu.Item>New</Menu.Item>
                    <Menu.Item>Open</Menu.Item>
                </Menu.Content>
            </Menu>
            <Menu>
                <Menu.Trigger>Edit</Menu.Trigger>
                <Menu.Content>
                    <Menu.Item>Undo</Menu.Item>
                    <Menu.Sub>
                        <Menu.SubTrigger>Find</Menu.SubTrigger>
                        <Menu.Content>
                            <Menu.Item>Find next</Menu.Item>
                        </Menu.Content>
                    </Menu.Sub>
                </Menu.Content>
            </Menu>
            <Menu>
                <Menu.Trigger>View</Menu.Trigger>
                <Menu.Content>
                    <Menu.Item>Zoom in</Menu.Item>
                </Menu.Content>
            </Menu>
        </Menubar>
    )
}

describe('Menubar', () => {
    it('has no axe violations, closed or open', async () => {
        const user = userEvent.setup()
        const { container } = render(<App />)
        expect((await axe(container)).violations).toHaveLength(0)
        await user.click(screen.getByRole('menuitem', { name: 'Edit' }))
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is one tab stop, with Left/Right/Home/End between its items', async () => {
        const user = userEvent.setup()
        render(<App />)
        expect(screen.getByRole('menubar', { name: 'Editor' })).toBeInTheDocument()
        const [file, edit, view] = ['File', 'Edit', 'View'].map((name) => screen.getByRole('menuitem', { name }))
        expect(file).toHaveAttribute('tabindex', '0')
        expect(edit).toHaveAttribute('tabindex', '-1')
        await user.tab()
        expect(file).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(edit).toHaveFocus()
        expect(edit).toHaveAttribute('tabindex', '0')
        expect(file).toHaveAttribute('tabindex', '-1')
        await user.keyboard('{End}')
        expect(view).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(file).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(view).toHaveFocus()
        // No menu opened by moving along a closed bar
        expect(view).toHaveAttribute('aria-expanded', 'false')
    })

    it('opens with Down, then Left/Right move to the neighbouring menu, open', async () => {
        const user = userEvent.setup()
        render(<App />)
        await user.tab()
        await user.keyboard('{ArrowDown}')
        expect(screen.getByRole('menuitem', { name: 'New' })).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(screen.getByRole('menuitem', { name: 'Undo' })).toHaveFocus()
        expect(screen.getByRole('menuitem', { name: 'File' })).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('aria-expanded', 'true')
        // On a submenu trigger, Right opens the submenu instead
        await user.keyboard('{ArrowDown}{ArrowRight}')
        expect(screen.getByRole('menuitem', { name: 'Find next' })).toHaveFocus()
        // From inside the submenu, Right moves along the bar
        await user.keyboard('{ArrowRight}')
        expect(screen.getByRole('menuitem', { name: 'Zoom in' })).toHaveFocus()
        expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('aria-expanded', 'false')
        await user.keyboard('{ArrowLeft}')
        expect(screen.getByRole('menuitem', { name: 'Undo' })).toHaveFocus()
        await user.keyboard('{Escape}')
        expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus()
        expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('aria-expanded', 'false')
    })

    it('opens one menu at a time, and pointing at another trigger switches while one is open', async () => {
        const user = userEvent.setup()
        render(<App />)
        await user.click(screen.getByRole('menuitem', { name: 'File' }))
        expect(screen.getByRole('menu', { name: 'File' })).toBeVisible()
        await user.hover(screen.getByRole('menuitem', { name: 'View' }))
        expect(screen.getByRole('menu', { name: 'View' })).toBeVisible()
        expect(screen.getByRole('menuitem', { name: 'File' })).toHaveAttribute('aria-expanded', 'false')
        await user.click(screen.getByRole('menuitem', { name: 'Zoom in' }))
        expect(screen.getByRole('menuitem', { name: 'View' })).toHaveFocus()
        expect(screen.getByRole('menuitem', { name: 'View' })).toHaveAttribute('aria-expanded', 'false')
        // Nothing open: hovering doesn't open anything
        await user.hover(screen.getByRole('menuitem', { name: 'Edit' }))
        expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('aria-expanded', 'false')
    })
})
