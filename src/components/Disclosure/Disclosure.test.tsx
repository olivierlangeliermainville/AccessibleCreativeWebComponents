import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Disclosure } from './index'

function setup(props: Omit<React.ComponentProps<typeof Disclosure>, 'children'> = {}) {
    return render(
        <Disclosure {...props}>
            <Disclosure.Trigger>Details</Disclosure.Trigger>
            <Disclosure.Panel>Content</Disclosure.Panel>
        </Disclosure>
    )
}

const button = () => screen.getByRole('button', { name: 'Details' })

describe('Disclosure', () => {
    it('has no axe violations when closed or open', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
        await userEvent.setup().click(button())
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('starts closed', () => {
        setup()
        expect(button()).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByText('Content')).not.toBeVisible()
    })

    it('respects defaultOpen', () => {
        setup({ defaultOpen: true })
        expect(button()).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Content')).toBeVisible()
    })

    it('points the button at the panel', () => {
        setup()
        expect(button()).toHaveAttribute('aria-controls', screen.getByText('Content').id)
        expect(button()).toHaveAttribute('type', 'button')
    })

    it('opens and closes on click', async () => {
        const user = userEvent.setup()
        setup()
        await user.click(button())
        expect(button()).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Content')).toBeVisible()
        await user.click(button())
        expect(screen.getByText('Content')).not.toBeVisible()
    })

    it('works with Enter and Space', async () => {
        const user = userEvent.setup()
        setup()
        await user.tab()
        await user.keyboard('{Enter}')
        expect(button()).toHaveAttribute('aria-expanded', 'true')
        await user.keyboard(' ')
        expect(button()).toHaveAttribute('aria-expanded', 'false')
    })

    it('sets data-open on the root', async () => {
        const { container } = setup()
        const root = container.firstElementChild!
        expect(root).not.toHaveAttribute('data-open')
        await userEvent.setup().click(button())
        expect(root).toHaveAttribute('data-open')
    })

    it('passes { open } to function children', async () => {
        render(
            <Disclosure>
                <Disclosure.Trigger aria-label="Details">{({ open }) => (open ? '−' : '+')}</Disclosure.Trigger>
                <Disclosure.Panel>Content</Disclosure.Panel>
            </Disclosure>
        )
        expect(button()).toHaveTextContent('+')
        await userEvent.setup().click(button())
        expect(button()).toHaveTextContent('−')
    })

    it('works controlled', async () => {
        const onOpenChange = vi.fn()
        function Controlled() {
            const [open, setOpen] = useState(false)
            return (
                <>
                    <p>{open ? 'Is open' : 'Is closed'}</p>
                    <Disclosure open={open} onOpenChange={(o) => { onOpenChange(o); setOpen(o) }}>
                        <Disclosure.Trigger>Details</Disclosure.Trigger>
                        <Disclosure.Panel>Content</Disclosure.Panel>
                    </Disclosure>
                </>
            )
        }
        render(<Controlled />)
        await userEvent.setup().click(button())
        expect(onOpenChange).toHaveBeenCalledWith(true)
        expect(screen.getByText('Is open')).toBeInTheDocument()
        expect(button()).toHaveAttribute('aria-expanded', 'true')
    })

    it('stays put when controlled and the parent ignores the change', async () => {
        setup({ open: false, onOpenChange: () => {} })
        await userEvent.setup().click(button())
        expect(button()).toHaveAttribute('aria-expanded', 'false')
    })

    it('cancels the toggle when onClick calls preventDefault', async () => {
        render(
            <Disclosure>
                <Disclosure.Trigger onClick={(e) => e.preventDefault()}>Details</Disclosure.Trigger>
                <Disclosure.Panel>Content</Disclosure.Panel>
            </Disclosure>
        )
        await userEvent.setup().click(button())
        expect(button()).toHaveAttribute('aria-expanded', 'false')
    })
})
