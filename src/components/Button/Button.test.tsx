import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { createRef, useState } from 'react'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { Button, ToggleButton } from './index'

afterEach(() => {
    vi.restoreAllMocks()
})

describe('Button', () => {
    it('defaults to type="button"', () => {
        render(<Button>Save</Button>)
        expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('type', 'button')
    })

    it('calls onClick from mouse, Enter and Space', async () => {
        const onClick = vi.fn()
        const user = userEvent.setup()
        render(<Button onClick={onClick}>Save</Button>)
        await user.click(screen.getByRole('button'))
        await user.keyboard('{Enter}')
        await user.keyboard(' ')
        expect(onClick).toHaveBeenCalledTimes(3)
    })

    it('disabled uses the native attribute and leaves the tab order', async () => {
        const user = userEvent.setup()
        render(<Button disabled>Save</Button>)
        const button = screen.getByRole('button')
        expect(button).toBeDisabled()
        expect(button).toHaveAttribute('data-disabled')
        await user.tab()
        expect(button).not.toHaveFocus()
    })

    it('focusableWhenDisabled stays focusable but blocks clicks', async () => {
        const onClick = vi.fn()
        const user = userEvent.setup()
        render(
            <Button disabled focusableWhenDisabled onClick={onClick}>
                Save
            </Button>,
        )
        const button = screen.getByRole('button')
        expect(button).not.toBeDisabled()
        expect(button).toHaveAttribute('aria-disabled', 'true')
        await user.tab()
        expect(button).toHaveFocus()
        await user.keyboard('{Enter}')
        await user.click(button)
        expect(onClick).not.toHaveBeenCalled()
    })

    it('loading keeps focus, blocks clicks and form submission', async () => {
        const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
        const user = userEvent.setup()
        render(
            <form onSubmit={onSubmit}>
                <Button type="submit" loading>
                    Save
                </Button>
            </form>,
        )
        const button = screen.getByRole('button')
        expect(button).toHaveAttribute('aria-busy', 'true')
        expect(button).toHaveAttribute('aria-disabled', 'true')
        expect(button).toHaveAttribute('data-loading')
        await user.tab()
        expect(button).toHaveFocus()
        await user.keyboard('{Enter}')
        await user.click(button)
        expect(onSubmit).not.toHaveBeenCalled()
    })

    it('keeps focus when switching to loading after a click', async () => {
        const user = userEvent.setup()
        function Demo() {
            const [loading, setLoading] = useState(false)
            return (
                <Button loading={loading} onClick={() => setLoading(true)}>
                    Save
                </Button>
            )
        }
        render(<Demo />)
        const button = screen.getByRole('button')
        await user.click(button)
        expect(button).toHaveAttribute('data-loading')
        expect(button).toHaveFocus()
    })

    it('announces loadingLabel in a status region', () => {
        const { rerender } = render(<Button loadingLabel="Saving…">Save</Button>)
        expect(screen.getByRole('status')).toHaveTextContent('')
        rerender(
            <Button loading loadingLabel="Saving…">
                Save
            </Button>,
        )
        expect(screen.getByRole('status')).toHaveTextContent('Saving…')
    })

    it('passes state to className, style and children functions', () => {
        render(
            <Button
                loading
                className={({ loading }) => (loading ? 'is-loading' : 'idle')}
                style={({ loading }) => ({ opacity: loading ? 0.5 : 1 })}
            >
                {({ loading }) => (loading ? 'Saving' : 'Save')}
            </Button>,
        )
        const button = screen.getByRole('button', { name: 'Saving' })
        expect(button).toHaveClass('is-loading')
        expect(button).toHaveStyle({ opacity: '0.5' })
    })

    it('forwards the ref', () => {
        const ref = createRef<HTMLButtonElement>()
        render(<Button ref={ref}>Save</Button>)
        expect(ref.current).toBe(screen.getByRole('button'))
    })

    it('warns when there is no accessible name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(
            <Button>
                <svg aria-hidden="true" />
            </Button>,
        )
        expect(warn).toHaveBeenCalled()
    })

    it('does not warn for an icon button with aria-label', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(
            <Button aria-label="Close">
                <svg aria-hidden="true" />
            </Button>,
        )
        expect(warn).not.toHaveBeenCalled()
    })

    it('has no axe violations', async () => {
        const { container } = render(
            <div>
                <Button>Save</Button>
                <Button disabled>Save</Button>
                <Button disabled focusableWhenDisabled>
                    Save
                </Button>
                <Button loading loadingLabel="Saving…">
                    Save
                </Button>
                <ToggleButton>Bold</ToggleButton>
            </div>,
        )
        expect((await axe(container)).violations).toHaveLength(0)
    })
})

describe('ToggleButton', () => {
    it('toggles aria-pressed when uncontrolled', async () => {
        const onPressedChange = vi.fn()
        const user = userEvent.setup()
        render(<ToggleButton onPressedChange={onPressedChange}>Bold</ToggleButton>)
        const button = screen.getByRole('button', { name: 'Bold' })
        expect(button).toHaveAttribute('aria-pressed', 'false')
        await user.click(button)
        expect(button).toHaveAttribute('aria-pressed', 'true')
        expect(button).toHaveAttribute('data-pressed')
        expect(onPressedChange).toHaveBeenLastCalledWith(true)
    })

    it('respects defaultPressed', () => {
        render(<ToggleButton defaultPressed>Bold</ToggleButton>)
        expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true')
    })

    it('follows the pressed prop when controlled', async () => {
        const onPressedChange = vi.fn()
        const user = userEvent.setup()
        render(
            <ToggleButton pressed={false} onPressedChange={onPressedChange}>
                Bold
            </ToggleButton>,
        )
        const button = screen.getByRole('button')
        await user.click(button)
        expect(onPressedChange).toHaveBeenCalledWith(true)
        expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('does not toggle when disabled', async () => {
        const user = userEvent.setup()
        render(
            <ToggleButton disabled focusableWhenDisabled>
                Bold
            </ToggleButton>,
        )
        const button = screen.getByRole('button')
        await user.click(button)
        expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('preventDefault in onClick cancels the toggle', async () => {
        const user = userEvent.setup()
        render(<ToggleButton onClick={(event) => event.preventDefault()}>Bold</ToggleButton>)
        const button = screen.getByRole('button')
        await user.click(button)
        expect(button).toHaveAttribute('aria-pressed', 'false')
    })

    it('passes pressed to render functions', () => {
        render(<ToggleButton defaultPressed>{({ pressed }) => (pressed ? 'On' : 'Off')}</ToggleButton>)
        expect(screen.getByRole('button', { name: 'On' })).toBeInTheDocument()
    })
})
