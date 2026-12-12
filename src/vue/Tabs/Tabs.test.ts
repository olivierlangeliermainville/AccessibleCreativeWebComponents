import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createSSRApp } from 'vue'
import { Tabs } from './index'

type Item = { value: string; label: string; tab?: Record<string, unknown> }
const abc: Item[] = [
    { value: 'a', label: 'A' },
    { value: 'b', label: 'B' },
    { value: 'c', label: 'C' },
]

const parts = (items: Item[], listLabel = 'Sections') => [
    h(Tabs.List, { 'aria-label': listLabel }, () =>
        items.map((item) => h(Tabs.Tab, { key: item.value, value: item.value, ...item.tab }, () => item.label)),
    ),
    ...items.map((item) => h(Tabs.Panel, { key: item.value, value: item.value }, () => `Panel ${item.label}`)),
]

function setup(props: Record<string, unknown> = {}, items = abc) {
    return render({ render: () => h(Tabs, props, () => parts(items)) })
}

const tab = (name: string) => screen.getByRole('tab', { name })

describe('Tabs (Vue)', () => {
    it('has no axe violations', async () => {
        const { container } = setup()
        await nextTick()
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('chooses the first tab when there is no default-value', async () => {
        setup()
        await nextTick()
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByRole('tabpanel')).toHaveTextContent('Panel A')
    })

    it('skips a disabled first tab when choosing one', async () => {
        setup({}, [{ value: 'a', label: 'A', tab: { disabled: true } }, { value: 'b', label: 'B' }])
        await nextTick()
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
    })

    it('starts on default-value', () => {
        setup({ defaultValue: 'b' })
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
        expect(tab('A')).toHaveAttribute('aria-selected', 'false')
        expect(screen.getByText('Panel B')).toBeVisible()
        expect(screen.getByText('Panel A')).not.toBeVisible()
    })

    it('links tabs and panels', () => {
        setup({ defaultValue: 'a' })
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
        setup({ defaultValue: 'a' })
        await userEvent.setup().click(tab('C'))
        expect(tab('C')).toHaveAttribute('aria-selected', 'true')
        expect(screen.getByText('Panel C')).toBeVisible()
    })

    it('moves and chooses with arrow keys, Home and End, wrapping around', async () => {
        setup({ defaultValue: 'a' })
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
        setup({ defaultValue: 'a' }, [abc[0], { ...abc[1], tab: { disabled: true } }, abc[2]])
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(tab('C')).toHaveFocus()
    })

    it('uses Up and Down when vertical', async () => {
        setup({ defaultValue: 'a', orientation: 'vertical' })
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
        setup({ defaultValue: 'a', activation: 'manual' })
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(tab('B')).toHaveFocus()
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
        await user.keyboard('{Enter}')
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
    })

    it('works with v-model:value', async () => {
        const value = ref('a')
        render({
            render: () => [
                h('p', `Showing ${value.value}`),
                h(Tabs, { value: value.value, 'onUpdate:value': (v: string) => (value.value = v) }, () => parts(abc)),
            ],
        })
        await userEvent.setup().click(tab('B'))
        expect(screen.getByText('Showing b')).toBeInTheDocument()
        expect(tab('B')).toHaveAttribute('aria-selected', 'true')
        value.value = 'c'
        await nextTick()
        expect(tab('C')).toHaveAttribute('aria-selected', 'true')
    })

    it('stays put when controlled and the parent ignores the change', async () => {
        setup({ value: 'a' })
        await userEvent.setup().click(tab('B'))
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
    })

    it('passes attributes and listeners to the button, and preventDefault cancels', async () => {
        const clicks: string[] = []
        setup({ defaultValue: 'a' }, [
            abc[0],
            {
                ...abc[1],
                tab: {
                    class: 'tab',
                    onClick: (e: MouseEvent) => {
                        clicks.push('b')
                        e.preventDefault()
                    },
                },
            },
        ])
        expect(tab('B')).toHaveClass('tab')
        await userEvent.setup().click(tab('B'))
        expect(clicks).toEqual(['b'])
        expect(tab('A')).toHaveAttribute('aria-selected', 'true')
    })

    it('leaves nested tabs alone', async () => {
        render({
            render: () =>
                h(Tabs, { defaultValue: 'a' }, () => [
                    h(Tabs.List, { 'aria-label': 'Outer' }, () => [
                        h(Tabs.Tab, { value: 'a' }, () => 'Outer A'),
                        h(Tabs.Tab, { value: 'b' }, () => 'Outer B'),
                    ]),
                    h(Tabs.Panel, { value: 'a' }, () =>
                        h(Tabs, { defaultValue: 'x' }, () => [
                            h(Tabs.List, { 'aria-label': 'Inner' }, () => [
                                h(Tabs.Tab, { value: 'x' }, () => 'Inner X'),
                                h(Tabs.Tab, { value: 'y' }, () => 'Inner Y'),
                            ]),
                            h(Tabs.Panel, { value: 'x' }, () => 'X'),
                            h(Tabs.Panel, { value: 'y' }, () => 'Y'),
                        ]),
                    ),
                    h(Tabs.Panel, { value: 'b' }, () => 'B'),
                ]),
        })
        tab('Inner X').focus()
        await userEvent.setup().keyboard('{ArrowRight}')
        expect(tab('Inner Y')).toHaveFocus()
        expect(tab('Outer A')).toHaveAttribute('aria-selected', 'true')
    })

    it('renders on the server with the default tab shown', async () => {
        const html = await renderToString(createSSRApp({ render: () => h(Tabs, { defaultValue: 'b' }, () => parts(abc)) }))
        expect(html).toContain('role="tablist"')
        expect(html).toMatch(/aria-selected="true"[^>]*>B</)
        expect(html).toMatch(/role="tabpanel"[^>]*>Panel B</)
    })
})
