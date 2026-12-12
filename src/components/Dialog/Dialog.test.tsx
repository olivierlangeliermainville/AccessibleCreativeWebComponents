import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { afterEach, describe, it, expect, vi } from 'vitest'
import { Dialog, type DialogContentProps, type DialogProps } from './index'

function setup(props: DialogProps = {}, contentProps: DialogContentProps = {}) {
    return render(
        <>
            <button type="button">Before</button>
            <Dialog {...props}>
                <Dialog.Trigger>Edit profile</Dialog.Trigger>
                <Dialog.Content {...contentProps}>
                    <Dialog.Title>Edit profile</Dialog.Title>
                    <Dialog.Description>Changes are saved when you press Save.</Dialog.Description>
                    <label>
                        Name <input />
                    </label>
                    <Dialog.Close>Cancel</Dialog.Close>
                </Dialog.Content>
            </Dialog>
        </>
    )
}

const trigger = () => screen.getByRole('button', { name: 'Edit profile' })
const dialog = () => screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement

afterEach(() => {
    document.documentElement.removeAttribute('style')
})

describe('Dialog', () => {
    it('has no axe violations when closed or open', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(trigger())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('starts closed and opens from the trigger', async () => {
        setup()
        expect(dialog().open).toBe(false)
        expect(dialog()).not.toBeVisible()
        expect(trigger()).toHaveAttribute('aria-haspopup', 'dialog')
        expect(trigger()).toHaveAttribute('aria-expanded', 'false')

        await userEvent.setup().click(trigger())
        expect(dialog().open).toBe(true)
        expect(screen.getByRole('dialog')).toBeVisible()
        expect(trigger()).toHaveAttribute('aria-expanded', 'true')
        expect(trigger()).toHaveAttribute('aria-controls', dialog().id)
    })

    it('is named and described by its Title and Description', async () => {
        setup()
        await userEvent.setup().click(trigger())
        const el = screen.getByRole('dialog', { name: 'Edit profile' })
        expect(el).toHaveAccessibleDescription('Changes are saved when you press Save.')
        expect(screen.getByRole('heading', { level: 2, name: 'Edit profile' })).toBeInTheDocument()
    })

    it('focuses the first focusable element on open', async () => {
        setup()
        await userEvent.setup().click(trigger())
        expect(screen.getByRole('textbox', { name: 'Name' })).toHaveFocus()
    })

    it('focuses data-autofocus first when there is one', async () => {
        render(
            <Dialog>
                <Dialog.Trigger>Open</Dialog.Trigger>
                <Dialog.Content>
                    <Dialog.Title>Delete file?</Dialog.Title>
                    <button type="button">Delete</button>
                    <Dialog.Close data-autofocus>Keep it</Dialog.Close>
                </Dialog.Content>
            </Dialog>
        )
        await userEvent.setup().click(screen.getByRole('button', { name: 'Open' }))
        expect(screen.getByRole('button', { name: 'Keep it' })).toHaveFocus()
    })

    it('focuses the dialog itself when nothing inside can take focus', async () => {
        render(
            <Dialog>
                <Dialog.Trigger>Open</Dialog.Trigger>
                <Dialog.Content>
                    <Dialog.Title>Notice</Dialog.Title>
                    <p>Read only.</p>
                </Dialog.Content>
            </Dialog>
        )
        await userEvent.setup().click(screen.getByRole('button', { name: 'Open' }))
        expect(screen.getByRole('dialog')).toHaveFocus()
        expect(screen.getByRole('dialog')).toHaveAttribute('tabindex', '-1')
    })

    it('closes with a Close button and gives focus back to the trigger', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.click(screen.getByRole('button', { name: 'Cancel' }))
        expect(dialog().open).toBe(false)
        expect(trigger()).toHaveFocus()
    })

    it('closes on Escape and gives focus back', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(dialog().open).toBe(false)
        expect(trigger()).toHaveFocus()
    })

    it('stays open on Escape with closeOnEscape={false}, or when onCancel prevents it', async () => {
        const user = userEvent.setup()
        const first = setup({}, { closeOnEscape: false })
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(dialog().open).toBe(true)
        first.unmount()

        setup({}, { onCancel: (e) => e.preventDefault() })
        await user.click(trigger())
        await user.keyboard('{Escape}')
        expect(dialog().open).toBe(true)
    })

    describe('backdrop', () => {
        const box = { left: 100, right: 300, top: 100, bottom: 300, width: 200, height: 200, x: 100, y: 100 }
        const clickAt = (el: HTMLElement, x: number, y: number) => {
            fireEvent.pointerDown(el, { clientX: x, clientY: y })
            fireEvent.click(el, { clientX: x, clientY: y })
        }

        it('closes on a click outside the dialog box', async () => {
            setup()
            await userEvent.setup().click(trigger())
            vi.spyOn(dialog(), 'getBoundingClientRect').mockReturnValue({ ...box, toJSON() {} } as DOMRect)
            clickAt(dialog(), 150, 150)
            expect(dialog().open).toBe(true)
            clickAt(dialog(), 10, 10)
            expect(dialog().open).toBe(false)
        })

        it('ignores a drag that started inside', async () => {
            setup()
            await userEvent.setup().click(trigger())
            vi.spyOn(dialog(), 'getBoundingClientRect').mockReturnValue({ ...box, toJSON() {} } as DOMRect)
            fireEvent.pointerDown(dialog(), { clientX: 150, clientY: 150 })
            fireEvent.click(dialog(), { clientX: 10, clientY: 10 })
            expect(dialog().open).toBe(true)
        })

        it('stays open for role="alertdialog" or closeOnBackdropClick={false}', async () => {
            const user = userEvent.setup()
            const first = setup({}, { role: 'alertdialog' })
            await user.click(trigger())
            const alert = screen.getByRole('alertdialog') as HTMLDialogElement
            vi.spyOn(alert, 'getBoundingClientRect').mockReturnValue({ ...box, toJSON() {} } as DOMRect)
            clickAt(alert, 10, 10)
            expect(alert.open).toBe(true)
            first.unmount()

            setup({}, { closeOnBackdropClick: false })
            await user.click(trigger())
            vi.spyOn(dialog(), 'getBoundingClientRect').mockReturnValue({ ...box, toJSON() {} } as DOMRect)
            clickAt(dialog(), 10, 10)
            expect(dialog().open).toBe(true)
        })
    })

    it('locks page scroll while open', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(trigger())
        expect(document.documentElement.style.overflow).toBe('hidden')
        await user.keyboard('{Escape}')
        expect(document.documentElement.style.overflow).toBe('')
    })

    it('keeps scroll locked until the last of two dialogs closes', async () => {
        render(
            <Dialog defaultOpen>
                <Dialog.Content aria-label="Outer">
                    <Dialog>
                        <Dialog.Trigger>Confirm</Dialog.Trigger>
                        <Dialog.Content aria-label="Inner">
                            <Dialog.Close>Done</Dialog.Close>
                        </Dialog.Content>
                    </Dialog>
                </Dialog.Content>
            </Dialog>
        )
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: 'Confirm' }))
        await user.keyboard('{Escape}')
        expect(screen.getByRole('dialog', { name: 'Outer' })).toBeVisible()
        expect(screen.getByRole('button', { name: 'Confirm' })).toHaveFocus()
        expect(document.documentElement.style.overflow).toBe('hidden')
        await user.keyboard('{Escape}')
        expect(document.documentElement.style.overflow).toBe('')
    })

    it('opens with defaultOpen', () => {
        setup({ defaultOpen: true })
        expect(dialog().open).toBe(true)
        expect(screen.getByRole('textbox')).toHaveFocus()
    })

    it('works controlled', async () => {
        const onOpenChange = vi.fn()
        function Controlled() {
            const [open, setOpen] = useState(false)
            return (
                <>
                    <p>{open ? 'Is open' : 'Is closed'}</p>
                    <button type="button" onClick={() => setOpen(true)}>Open from outside</button>
                    <Dialog open={open} onOpenChange={(o) => { onOpenChange(o); setOpen(o) }}>
                        <Dialog.Content aria-label="Controlled">
                            <Dialog.Close>Close</Dialog.Close>
                        </Dialog.Content>
                    </Dialog>
                </>
            )
        }
        render(<Controlled />)
        const user = userEvent.setup()
        await user.click(screen.getByRole('button', { name: 'Open from outside' }))
        expect(screen.getByText('Is open')).toBeInTheDocument()
        await user.keyboard('{Escape}')
        expect(onOpenChange).toHaveBeenLastCalledWith(false)
        expect(screen.getByText('Is closed')).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Open from outside' })).toHaveFocus()
    })

    it('stays open when controlled and the parent ignores the change', async () => {
        setup({ open: true, onOpenChange: () => {} })
        await userEvent.setup().keyboard('{Escape}')
        expect(dialog().open).toBe(true)
    })

    it('cancels opening or closing when onClick calls preventDefault', async () => {
        render(
            <Dialog>
                <Dialog.Trigger onClick={(e) => e.preventDefault()}>Open</Dialog.Trigger>
                <Dialog.Content aria-label="Example" />
            </Dialog>
        )
        await userEvent.setup().click(screen.getByRole('button', { name: 'Open' }))
        expect((screen.getByRole('dialog', { hidden: true }) as HTMLDialogElement).open).toBe(false)
    })

    it('syncs state when a form with method="dialog" closes it', async () => {
        const onOpenChange = vi.fn()
        render(
            <Dialog defaultOpen onOpenChange={onOpenChange}>
                <Dialog.Content aria-label="Form" />
            </Dialog>
        )
        const el = screen.getByRole('dialog') as HTMLDialogElement
        el.close()
        expect(onOpenChange).toHaveBeenCalledWith(false)
    })

    it('restores scroll and focus when unmounted while open', async () => {
        function Host() {
            const [shown, setShown] = useState(true)
            return (
                <>
                    <button type="button" onClick={() => setShown(false)}>Remove</button>
                    {shown && (
                        <Dialog defaultOpen>
                            <Dialog.Content aria-label="Temp">
                                <button type="button" onClick={() => setShown(false)}>Remove from inside</button>
                            </Dialog.Content>
                        </Dialog>
                    )}
                </>
            )
        }
        render(<Host />)
        expect(document.documentElement.style.overflow).toBe('hidden')
        await userEvent.setup().click(screen.getByRole('button', { name: 'Remove from inside' }))
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
        expect(document.documentElement.style.overflow).toBe('')
    })

    it('warns in development when the dialog has no name', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(
            <Dialog defaultOpen>
                <Dialog.Content>
                    <p>No title</p>
                </Dialog.Content>
            </Dialog>
        )
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockClear()
        setup({ defaultOpen: true })
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })
})
