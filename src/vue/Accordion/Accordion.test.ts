import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { h } from 'vue'
import { Accordion, AccordionItem, AccordionTrigger, AccordionPanel, type HeadingTag } from './index'

const item = (label: string, content: string, props: Record<string, unknown> = {}, headingTag: HeadingTag = 'h2') =>
    h(Accordion.Item, props, () => [
        h(Accordion.Trigger, { headingTag }, () => label),
        h(Accordion.Panel, null, () => h('p', content)),
    ])

function setup(props: Record<string, unknown> = {}) {
    return render({
        render: () =>
            h(Accordion, props, () => [item('Label', 'Content'), item('Label', 'Content'), item('Label', 'Content')]),
    })
}

describe('Accordion (Vue)', () => {
    it('Arrow keys navigate between triggers', async () => {
        setup()
        const user = userEvent.setup()
        const triggers = screen.getAllByRole('button', { name: 'Label' })
        await user.tab()
        await user.keyboard('{ArrowDown}')
        expect(triggers[1]).toHaveFocus()
        await user.keyboard('{ArrowUp}')
        expect(triggers[0]).toHaveFocus()
        await user.keyboard('{End}')
        expect(triggers[2]).toHaveFocus()
        await user.keyboard('{Home}')
        expect(triggers[0]).toHaveFocus()
    })

    it('has no axe violations', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('only allows one drawer to be open at a time', async () => {
        setup()
        const user = userEvent.setup()
        const triggers = screen.getAllByRole('button', { name: 'Label' })

        await user.click(triggers[0])
        expect(triggers[0]).toHaveAttribute('aria-expanded', 'true')

        await user.click(triggers[1])
        expect(triggers[1]).toHaveAttribute('aria-expanded', 'true')
        expect(triggers[0]).toHaveAttribute('aria-expanded', 'false')
    })

    it('allows multiple drawers to be open at a time', async () => {
        setup({ type: 'multiple' })
        const user = userEvent.setup()
        const triggers = screen.getAllByRole('button', { name: 'Label' })
        await user.click(triggers[0])
        await user.click(triggers[1])
        expect(triggers[0]).toHaveAttribute('aria-expanded', 'true')
        expect(triggers[1]).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getAllByText('Content')[0]).toBeVisible()
        expect(screen.getAllByText('Content')[1]).toBeVisible()
    })

    it('closes an open item when clicked in single mode', async () => {
        setup()
        const user = userEvent.setup()
        const triggers = screen.getAllByRole('button', { name: 'Label' })
        await user.click(triggers[0])
        expect(triggers[0]).toHaveAttribute('aria-expanded', 'true')
        await user.click(triggers[0])
        expect(triggers[0]).toHaveAttribute('aria-expanded', 'false')
    })

    it('opens the item matching defaultValue', () => {
        render({
            render: () =>
                h(Accordion, { defaultValue: 'b' }, () => [
                    item('A', 'a', { value: 'a' }),
                    item('B', 'b', { value: 'b' }),
                ]),
        })
        expect(screen.getByRole('button', { name: 'A' })).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByRole('button', { name: 'B' })).toHaveAttribute('aria-expanded', 'true')
    })

    it('passes attributes and listeners to the trigger button, keeping the toggle', async () => {
        const clicks: string[] = []
        render({
            render: () =>
                h(AccordionItem, null, () => [
                    h(AccordionTrigger, { class: 'trigger', onClick: () => clicks.push('mine') }, () => 'Label'),
                    h(AccordionPanel, null, () => 'Content'),
                ]),
        })
        const button = screen.getByRole('button', { name: 'Label' })
        expect(button).toHaveClass('trigger')
        await userEvent.setup().click(button)
        expect(clicks).toEqual(['mine'])
        expect(button).toHaveAttribute('aria-expanded', 'true')
    })
})

describe('Accordion.Item (Vue)', () => {
    const single = (props: Record<string, unknown> = {}) => render({ render: () => item('Label', 'Content', props) })

    it('has no axe violations with defaultOpen', async () => {
        const { container } = single({ defaultOpen: true })
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('respects the defaultOpen prop', () => {
        single({ defaultOpen: true })
        expect(screen.getByRole('button', { name: 'Label' })).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Content')).toBeVisible()
    })

    it('renders the chosen heading level', () => {
        single()
        expect(screen.getByRole('heading', { level: 2, name: 'Label' })).toBeInTheDocument()
    })

    it('starts closed', () => {
        single()
        expect(screen.getByRole('button', { name: 'Label' })).toHaveAttribute('aria-expanded', 'false')
        expect(screen.getByText('Content')).not.toBeVisible()
    })

    it('opens and closes on click', async () => {
        const user = userEvent.setup()
        single()
        const button = screen.getByRole('button', { name: 'Label' })
        await user.click(button)
        expect(button).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByText('Content')).toBeVisible()
        await user.click(button)
        expect(button).toHaveAttribute('aria-expanded', 'false')
    })

    it('works with Enter and Space', async () => {
        const user = userEvent.setup()
        single()
        const button = screen.getByRole('button', { name: 'Label' })
        await user.tab()
        expect(button).toHaveFocus()
        await user.keyboard('{Enter}')
        expect(button).toHaveAttribute('aria-expanded', 'true')
        await user.keyboard(' ')
        expect(button).toHaveAttribute('aria-expanded', 'false')
    })

    it('labels the panel with the trigger', async () => {
        const user = userEvent.setup()
        single()
        await user.click(screen.getByRole('button', { name: 'Label' }))
        expect(screen.getByRole('region', { name: 'Label' })).toBeInTheDocument()
    })

    it('has no axe violations when closed or open', async () => {
        const user = userEvent.setup()
        const { container } = single()
        expect((await axe(container)).violations).toHaveLength(0)
        await user.click(screen.getByRole('button', { name: 'Label' }))
        expect((await axe(container)).violations).toHaveLength(0)
    })
})
