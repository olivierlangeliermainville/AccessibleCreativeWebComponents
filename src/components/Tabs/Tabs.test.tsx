import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Tabs } from './index'

function setup(props: Omit<React.ComponentProps<typeof Tabs>, 'children'> = {}, disabledB = false) {
    return render(
        <Tabs {...props}>
            <Tabs.List aria-label="Sections">
                <Tabs.Tab value="a">A</Tabs.Tab>
                <Tabs.Tab value="b" disabled={disabledB}>B</Tabs.Tab>
                <Tabs.Tab value="c">C</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="a">Panel A</Tabs.Panel>
            <Tabs.Panel value="b">Panel B</Tabs.Panel>
            <Tabs.Panel value="c">Panel C</Tabs.Panel>
        </Tabs>
    )
}

const tab = (name: string) => screen.getByRole('tab', { name })

describe('Tabs', () => {
    it('has no axe violations', async () => {
        const { container } = setup()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('chooses the first tab when there is no defaultValue', () => {
        setup()
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A')
    })

    it('skips a disabled first tab when choosing one', () => {
        render(
            <Tabs>
                <Tabs.List aria-label="Sections">
                    <Tabs.Tab value="a" disabled>A</Tabs.Tab>
                    <Tabs.Tab value="b">B</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="a">Panel A</Tabs.Panel>
                <Tabs.Panel value="b">Panel B</Tabs.Panel>
            </Tabs>
        )
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
    })

    it('starts on defaultValue', () => {
        setup({ defaultValue: 'b' })
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
        expect(tab('A')).toHaveAttribute('aria-selected', 'false')
        expect(screen.getByText('Panel B')).toBeVisible()
        expect(screen.getByText('Panel A')).not.toBeVisible()
    })

    it('links tabs and panels', () => {
        setup()
        const panel = screen.getByRole('tabpanel', { name: 'A' })
        expect(tab('A')).toHaveAttribute('aria-controls', panel.id)
        expect(panel).toHaveAttribute('tabindex', '0')
    })

    it('keeps only the chosen tab in the tab order', async () => {
        setup({ defaultValue: 'b' })
        const user = userEvent.setup()
        expect(tab('A')).toHaveAttribute('tabindex', '-1')
        expect(tab('B')).toHaveAttribute('tabindex', '0')
        await user.tab()
        expect(tab('B')).toHaveFocus()
        await user.tab()
        expect(screen.getByRole('tabpanel')).toHaveFocus()
    })

    it('chooses a tab on click', async () => {
        setup()
        await userEvent.setup().click(tab('C'))
        expect(tab('C')).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByText('Panel C')).toBeVisible()
    })

    it('moves and chooses with arrow keys, Home and End, wrapping around', async () => {
        setup()
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(tab('B')).toHaveFocus()
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
        await user.keyboard('{End}')
        expect(tab('C')).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(tab('A')).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(tab('C')).toHaveFocus()
        await user.keyboard('{Home}')
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
    })

    it('skips disabled tabs', async () => {
        setup({}, true)
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(tab('C')).toHaveFocus()
    })

    it('uses Up and Down when vertical', async () => {
        setup({ orientation: 'vertical' })
        const user = userEvent.setup()
        expect(screen.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(tab('A')).toHaveFocus()
        await user.keyboard('{ArrowDown}')
        expect(tab('B')).toHaveFocus()
        await user.keyboard('{ArrowUp}')
        expect(tab('A')).toHaveFocus()
    })

    it('only moves focus in manual mode, Enter chooses', async () => {
        setup({ activation: 'manual' })
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(tab('B')).toHaveFocus()
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
        await user.keyboard('{Enter}')
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
    })

    it('works controlled', async () => {
        const onValueChange = vi.fn()
        function Controlled() {
            const [value, setValue] = useState('a')
            return (
                <>
                    <p>Showing {value}</p>
                    <Tabs value={value} onValueChange={(v) => { onValueChange(v); setValue(v) }}>
                        <Tabs.List aria-label="Sections">
                            <Tabs.Tab value="a">A</Tabs.Tab>
                            <Tabs.Tab value="b">B</Tabs.Tab>
                        </Tabs.List>
                        <Tabs.Panel value="a">Panel A</Tabs.Panel>
                        <Tabs.Panel value="b">Panel B</Tabs.Panel>
                    </Tabs>
                </>
            )
        }
        render(<Controlled />)
        await userEvent.setup().click(tab('B'))
        expect(onValueChange).toHaveBeenCalledWith('b')
        expect(screen.getByText('Showing b')).toBeInTheDocument()
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
    })

    it('stays put when controlled and the parent ignores the change', async () => {
        setup({ value: 'a', onValueChange: () => {} })
        await userEvent.setup().click(tab('B'))
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
    })

    it('cancels the change when onClick calls preventDefault', async () => {
        render(
            <Tabs>
                <Tabs.List aria-label="Sections">
                    <Tabs.Tab value="a">A</Tabs.Tab>
                    <Tabs.Tab value="b" onClick={(e) => e.preventDefault()}>B</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="a">Panel A</Tabs.Panel>
                <Tabs.Panel value="b">Panel B</Tabs.Panel>
            </Tabs>
        )
        await userEvent.setup().click(tab('B'))
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
    })

    it('leaves nested tabs alone', async () => {
        render(
            <Tabs>
                <Tabs.List aria-label="Outer">
                    <Tabs.Tab value="a">Outer A</Tabs.Tab>
                    <Tabs.Tab value="b">Outer B</Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="a">
                    <Tabs>
                        <Tabs.List aria-label="Inner">
                            <Tabs.Tab value="x">Inner X</Tabs.Tab>
                            <Tabs.Tab value="y">Inner Y</Tabs.Tab>
                        </Tabs.List>
                        <Tabs.Panel value="x">X</Tabs.Panel>
                        <Tabs.Panel value="y">Y</Tabs.Panel>
                    </Tabs>
                </Tabs.Panel>
                <Tabs.Panel value="b">B</Tabs.Panel>
            </Tabs>
        )
        const user = userEvent.setup()
        tab('Inner X').focus()
        await user.keyboard('{ArrowRight}')
        expect(tab('Inner Y')).toHaveFocus()
        expect(tab('Outer A')).toHaveAttribute('aria-selected', 'true')
    })
})
