import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Switch, type SwitchProps } from './index'

function Labelled(props: Partial<SwitchProps>) {
    return (
        <div>
            <label htmlFor="wifi">Wi-Fi</label>
            <Switch id="wifi" {...props}>
                <Switch.Thumb className="thumb" />
            </Switch>
        </div>
    )
}

describe('Switch', () => {
    it('has no axe violations, on or off', async () => {
        const { container, rerender } = render(<Labelled />)
        expect((await axe(container)).violations).toHaveLength(0)
        rerender(<Labelled checked />)
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a switch named by its label, off by default', () => {
        render(<Labelled />)
        const control = screen.getByRole('switch', { name: 'Wi-Fi' })
        expect(control).toHaveAttribute('aria-checked', 'false')
        expect(control).toHaveAttribute('type', 'button')
        expect(control).toHaveAttribute('data-state', 'unchecked')
    })

    it('toggles on click, Space, Enter and a click on its label', async () => {
        const user = userEvent.setup()
        const onCheckedChange = vi.fn()
        render(<Labelled onCheckedChange={onCheckedChange} />)
        const control = screen.getByRole('switch')
        await user.click(control)
        expect(control).toBeChecked()
        expect(control).toHaveAttribute('data-checked')
        expect(control.querySelector('.thumb')).toHaveAttribute('data-state', 'checked')
        await user.keyboard(' ')
        expect(control).not.toBeChecked()
        await user.keyboard('{Enter}')
        expect(control).toBeChecked()
        await user.click(screen.getByText('Wi-Fi'))
        expect(control).not.toBeChecked()
        expect(onCheckedChange.mock.calls).toEqual([[true], [false], [true], [false]])
    })

    it('can be controlled', async () => {
        const user = userEvent.setup()
        function Controlled() {
            const [on, setOn] = useState(true)
            return (
                <>
                    <Switch aria-label="Dark mode" checked={on} onCheckedChange={setOn} />
                    <p>{on ? 'dark' : 'light'}</p>
                </>
            )
        }
        render(<Controlled />)
        expect(screen.getByRole('switch', { name: 'Dark mode' })).toBeChecked()
        await user.click(screen.getByRole('switch'))
        expect(screen.getByText('light')).toBeInTheDocument()
    })

    it('stays put when controlled without an update, or when onClick prevents it', async () => {
        const user = userEvent.setup()
        const { rerender } = render(<Switch aria-label="Locked" checked={false} />)
        await user.click(screen.getByRole('switch'))
        expect(screen.getByRole('switch')).not.toBeChecked()
        rerender(<Switch aria-label="Locked" onClick={(event) => event.preventDefault()} />)
        await user.click(screen.getByRole('switch'))
        expect(screen.getByRole('switch')).not.toBeChecked()
    })

    it('does nothing when disabled', async () => {
        const user = userEvent.setup()
        const onCheckedChange = vi.fn()
        render(<Labelled disabled onCheckedChange={onCheckedChange} />)
        await user.click(screen.getByRole('switch'))
        expect(onCheckedChange).not.toHaveBeenCalled()
        expect(screen.getByRole('switch')).toHaveAttribute('data-disabled')
    })

    it('is submitted with a form only while on', async () => {
        const user = userEvent.setup()
        render(
            <form aria-label="Settings">
                <Switch aria-label="Newsletter" name="newsletter" value="yes" />
            </form>
        )
        const form = screen.getByRole('form') as HTMLFormElement
        expect(new FormData(form).get('newsletter')).toBeNull()
        await user.click(screen.getByRole('switch'))
        expect(new FormData(form).get('newsletter')).toBe('yes')
    })

    it('warns in development when it has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(<Switch />)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('no accessible name'))
        warn.mockClear()
        render(<Labelled />)
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })

    it('forwards its ref to the button', () => {
        let node: HTMLButtonElement | null = null
        render(<Switch aria-label="Ref" ref={(el) => {
            node = el
        }} />)
        expect(node).toBe(screen.getByRole('switch'))
    })
})
