import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect } from 'vitest'
import { Popover, type PopoverProps } from './index'
import { Dialog } from '../Dialog'

function setup(props: Omit<PopoverProps, 'children'> = {}) {
    return render(
        <>
            <Popover {...props}>
                <Popover.Trigger>Share</Popover.Trigger>
                <Popover.Content>
                    <Popover.Title>Share this page</Popover.Title>
                    <label>
                        Link <input defaultValue="https://example.com" />
                    </label>
                    <Popover.Close>Done</Popover.Close>
                </Popover.Content>
            </Popover>
            <button type="button">After</button>
            <p>Outside text</p>
        </>
    )
}

const trigger = () => screen.getByRole('button', { name: 'Share' })
const panel = () => screen.getByRole('dialog', { hidden: true })

describe('Popover', () => {
    it('has no axe violations when closed or open', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(trigger())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('opens on click as a named, non-modal dialog and focuses the first field', async () => {
        setup()
        expect(panel()).not.toBeVisible()
        expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
        await userEvent.setup().click(trigger())
        const el = screen.getByRole('dialog', { name: 'Share this page' })
        expect(el).toBeVisible()
        expect(el).not.toHaveAttribute('aria-modal')
        expect(trigger()).toHaveAttribute('aria-expanded', 'true')
        expect(trigger()).toHaveAttribute('aria-controls', el.id)
        expect(screen.getByRole('textbox', { name: 'Link' })).toHaveFocus()
    })

    it('toggles closed from the trigger', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(trigger())
        expect(panel()).not.toBeVisible()
    })

    it('closes on Escape and with Close, giving focus back to the trigger', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(panel()).not.toBeVisible()
        expect(trigger()).toHaveFocus()

        await user.click(trigger())
        await user.click(screen.getByRole('button', { name: 'Done' }))
        expect(panel()).not.toBeVisible()
        expect(trigger()).toHaveFocus()
    })

    it('closes on a press outside, leaving focus where it went', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(screen.getByRole('button', { name: 'After' }))
        expect(panel()).not.toBeVisible()
        expect(screen.getByRole('button', { name: 'After' })).toHaveFocus()

        await user.click(trigger())
        await user.click(screen.getByText('Outside text'))
        expect(panel()).not.toBeVisible()
    })

    it('stays open for clicks inside, and closes when Tab leaves it', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(screen.getByRole('heading', { name: 'Share this page' }))
        expect(panel()).toBeVisible()
        await user.click(screen.getByRole('textbox'))
        await user.tab()
        expect(screen.getByRole('button', { name: 'Done' })).toHaveFocus()
        await user.tab()
        expect(panel()).not.toBeVisible()
    })

    it('focuses the panel itself when nothing inside can take focus', async () => {
        render(
            <Popover>
                <Popover.Trigger>Info</Popover.Trigger>
                <Popover.Content aria-label="About">Plain text only.</Popover.Content>
            </Popover>
        )
        await userEvent.setup().click(screen.getByRole('button', { name: 'Info' }))
        expect(screen.getByRole('dialog', { name: 'About' })).toHaveFocus()
    })

    it('closes only itself on Escape inside a dialog', async () => {
        render(
            <Dialog defaultOpen>
                <Dialog.Content aria-label="Settings">
                    <Popover>
                        <Popover.Trigger>Share</Popover.Trigger>
                        <Popover.Content aria-label="Share">
                            <Popover.Close>Done</Popover.Close>
                        </Popover.Content>
                    </Popover>
                </Dialog.Content>
            </Dialog>
        )
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        // Hidden elements get no accessible name in Testing Library, so find it by its label
        expect(document.querySelector('[aria-label="Share"]')).not.toBeVisible()
        expect(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible()
    })

    it('works controlled', async () => {
        function Controlled() {
            const [open, setOpen] = useState(false)
            return (
                <>
                    <p>{open ? 'Is open' : 'Is closed'}</p>
                    <Popover open={open} onOpenChange={setOpen}>
                        <Popover.Trigger>Share</Popover.Trigger>
                        <Popover.Content aria-label="Share">
                            <Popover.Close>Done</Popover.Close>
                        </Popover.Content>
                    </Popover>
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
})
