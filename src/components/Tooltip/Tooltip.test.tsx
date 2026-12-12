import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { Tooltip, type TooltipProps } from './index'
import { Dialog } from '../Dialog'

// Tooltips share "one at a time" and "skip the delay right after another" across instances.
// Each test moves the clock far ahead so it starts cold.
let clock = 0
beforeEach(() => {
    // shouldAdvanceTime: Testing Library waits on a real setTimeout(0) after each action, and only
    // advances fake timers by itself under Jest
    vi.useFakeTimers({ shouldAdvanceTime: true })
    vi.setSystemTime(Date.now() + 3_600_000 * ++clock)
})
afterEach(() => {
    vi.useRealTimers()
})

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms))

function setup(props: Omit<TooltipProps, 'children'> = {}) {
    return render(
        <>
            <Tooltip {...props}>
                <Tooltip.Trigger>Save</Tooltip.Trigger>
                <Tooltip.Content>Saves to your drafts</Tooltip.Content>
            </Tooltip>
            <button type="button">Elsewhere</button>
        </>
    )
}

const trigger = () => screen.getByRole('button', { name: 'Save' })
const tip = () => screen.getByRole('tooltip', { hidden: true })

describe('Tooltip', () => {
    it('has no axe violations when hidden or shown', async () => {
        const { container } = setup()
        vi.useRealTimers()
        expect((await axe(container)).violations).toHaveLength(0)
        trigger().focus()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('describes the trigger even while hidden', () => {
        setup()
        expect(tip()).not.toBeVisible()
        expect(trigger()).toHaveAccessibleDescription('Saves to your drafts')
        expect(trigger()).toHaveAttribute('type', 'button')
    })

    it('names an icon-only trigger with kind="label"', () => {
        render(
            <Tooltip kind="label">
                <Tooltip.Trigger>
                    <svg aria-hidden="true" />
                </Tooltip.Trigger>
                <Tooltip.Content>Settings</Tooltip.Content>
            </Tooltip>
        )
        expect(screen.getByRole('button', { name: 'Settings' })).not.toHaveAttribute('aria-describedby')
    })

    it('shows after the hover delay, not before', async () => {
        setup({ openDelay: 500 })
        await user().hover(trigger())
        await wait(400)
        expect(tip()).not.toBeVisible()
        await wait(100)
        expect(screen.getByRole('tooltip')).toBeVisible()
    })

    it('does not show when the pointer leaves before the delay', async () => {
        setup()
        const u = user()
        await u.hover(trigger())
        await wait(200)
        await u.unhover(trigger())
        await wait(1000)
        expect(tip()).not.toBeVisible()
    })

    it('stays visible while hovered, with no timeout (persistent)', async () => {
        setup()
        await user().hover(trigger())
        await wait(500)
        await wait(60_000)
        expect(tip()).toBeVisible()
    })

    it('hides after the close delay once the pointer leaves', async () => {
        setup({ closeDelay: 150 })
        const u = user()
        await u.hover(trigger())
        await wait(500)
        await u.unhover(trigger())
        await wait(100)
        expect(tip()).toBeVisible()
        await wait(50)
        expect(tip()).not.toBeVisible()
    })

    it('stays visible while the pointer moves onto the tooltip (hoverable)', async () => {
        setup({ closeDelay: 150 })
        const u = user()
        await u.hover(trigger())
        await wait(500)
        // Crossing the gap: the pointer leaves, then reaches the tooltip within the close delay
        await u.unhover(trigger())
        await wait(100)
        await u.hover(tip())
        await wait(1000)
        expect(tip()).toBeVisible()
    })

    it('shows at once on keyboard focus and hides on blur', async () => {
        setup()
        const u = user()
        await u.tab()
        expect(trigger()).toHaveFocus()
        expect(tip()).toBeVisible()
        await u.tab()
        expect(tip()).not.toBeVisible()
    })

    it('hides on Escape without moving focus, and stays hidden until you come back (dismissible)', async () => {
        setup()
        const u = user()
        await u.hover(trigger())
        await u.tab()
        expect(tip()).toBeVisible()
        await u.keyboard('{Escape}')
        expect(tip()).not.toBeVisible()
        expect(trigger()).toHaveFocus()
        // Still hovered and focused: doesn't pop back
        await wait(2000)
        expect(tip()).not.toBeVisible()
        // Leave and come back: shows again
        await u.unhover(trigger())
        await u.tab()
        await u.tab({ shift: true })
        expect(tip()).toBeVisible()
    })

    it('hides only itself on Escape inside a dialog', async () => {
        render(
            <Dialog defaultOpen>
                <Dialog.Content aria-label="Settings">
                    <Tooltip>
                        <Tooltip.Trigger>Save</Tooltip.Trigger>
                        <Tooltip.Content>Saves to your drafts</Tooltip.Content>
                    </Tooltip>
                </Dialog.Content>
            </Dialog>
        )
        expect(trigger()).toHaveFocus()
        const u = user()
        await u.tab()
        await u.tab({ shift: true })
        expect(tip()).toBeVisible()
        await u.keyboard('{Escape}')
        expect(tip()).not.toBeVisible()
        expect(screen.getByRole('dialog')).toBeVisible()
        await u.keyboard('{Escape}')
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    it('shows one at a time, and skips the delay when moving to the next', async () => {
        render(
            <>
                <Tooltip>
                    <Tooltip.Trigger>Bold</Tooltip.Trigger>
                    <Tooltip.Content>Ctrl+B</Tooltip.Content>
                </Tooltip>
                <Tooltip>
                    <Tooltip.Trigger>Italic</Tooltip.Trigger>
                    <Tooltip.Content>Ctrl+I</Tooltip.Content>
                </Tooltip>
            </>
        )
        const u = user()
        await u.hover(screen.getByRole('button', { name: 'Bold' }))
        await wait(500)
        expect(screen.getByRole('tooltip', { name: 'Ctrl+B' })).toBeVisible()
        await u.hover(screen.getByRole('button', { name: 'Italic' }))
        expect(screen.getByRole('tooltip', { name: 'Ctrl+I' })).toBeVisible()
        expect(screen.getByText('Ctrl+B')).not.toBeVisible()
    })

    it('ignores touch pointers', async () => {
        setup()
        fireEvent.pointerOver(trigger(), { pointerType: 'touch' })
        await wait(1000)
        expect(tip()).not.toBeVisible()
    })

    it('works controlled', async () => {
        const onOpenChange = vi.fn()
        function Controlled() {
            const [open, setOpen] = useState(false)
            return (
                <>
                    <p>{open ? 'Shown' : 'Hidden'}</p>
                    <Tooltip open={open} onOpenChange={(o) => { onOpenChange(o); setOpen(o) }}>
                        <Tooltip.Trigger>Save</Tooltip.Trigger>
                        <Tooltip.Content>Saves to your drafts</Tooltip.Content>
                    </Tooltip>
                </>
            )
        }
        render(<Controlled />)
        await user().tab()
        expect(screen.getByText('Shown')).toBeInTheDocument()
        expect(onOpenChange).toHaveBeenCalledWith(true)
    })
})
