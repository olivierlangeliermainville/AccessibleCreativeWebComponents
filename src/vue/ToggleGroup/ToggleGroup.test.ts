import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { ToggleGroup } from './index'

type Item = { value: string; label: string; props?: Record<string, unknown> }
const align: Item[] = [
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
]
const marks: Item[] = [
    { value: 'bold', label: 'Bold' },
    { value: 'italic', label: 'Italic' },
    { value: 'underline', label: 'Underline' },
]

const group = (props: Record<string, unknown>, items: Item[]) =>
    h(ToggleGroup, { type: 'single', 'aria-label': 'Alignment', ...props }, () =>
        items.map((i) => h(ToggleGroup.Item, { key: i.value, value: i.value, ...i.props }, () => i.label)),
    )

function setup(props: Record<string, unknown> = {}, items = align) {
    return render({ render: () => group(props, items) })
}

const item = (name: string) => screen.getByRole('button', { name })

describe('ToggleGroup (Vue)', () => {
    it('has no axe violations', async () => {
        const { container } = setup({ defaultValue: 'left' })
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a named group of toggle buttons', () => {
        setup()
        expect(screen.getByRole('group', { name: 'Alignment' })).toBeInTheDocument()
        expect(item('Left')).toHaveAttribute('aria-pressed', 'false')
    })

    it('presses one item at a time in single mode', async () => {
        setup()
        const user = userEvent.setup()
        await user.click(item('Left'))
        await user.click(item('Right'))
        expect(item('Right')).toHaveAttribute('aria-pressed', 'true')
        expect(item('Left')).toHaveAttribute('aria-pressed', 'false')
    })

    it('releases the pressed item by default, keeps it with :allow-empty="false"', async () => {
        const user = userEvent.setup()
        const first = setup({ defaultValue: 'left' })
        await user.click(item('Left'))
        expect(item('Left')).toHaveAttribute('aria-pressed', 'false')
        first.unmount()

        setup({ defaultValue: 'left', allowEmpty: false })
        await user.click(item('Left'))
        expect(item('Left')).toHaveAttribute('aria-pressed', 'true')
    })

    it('presses items on their own in multiple mode', async () => {
        const emitted: unknown[] = []
        setup({ type: 'multiple', 'onUpdate:value': (v: unknown) => emitted.push(v) }, marks)
        const user = userEvent.setup()
        await user.click(item('Bold'))
        await user.click(item('Italic'))
        await user.click(item('Bold'))
        expect(emitted).toEqual([['bold'], ['bold', 'italic'], ['italic']])
        expect(item('Italic')).toHaveAttribute('aria-pressed', 'true')
        expect(item('Bold')).toHaveAttribute('aria-pressed', 'false')
    })

    it('works with v-model:value', async () => {
        const value = ref<string | null>('left')
        render({
            render: () => [
                h('p', `Aligned ${value.value}`),
                group({ value: value.value, 'onUpdate:value': (v: string | null) => (value.value = v) }, align),
            ],
        })
        await userEvent.setup().click(item('Right'))
        expect(screen.getByText('Aligned right')).toBeInTheDocument()
        value.value = 'center'
        await nextTick()
        expect(item('Center')).toHaveAttribute('aria-pressed', 'true')
    })

    it('stays put when controlled and the parent ignores the change', async () => {
        setup({ value: 'left' })
        await userEvent.setup().click(item('Right'))
        expect(item('Left')).toHaveAttribute('aria-pressed', 'true')
    })

    it('is one tab stop: the pressed item, or the first one', async () => {
        setup({ defaultValue: 'right' })
        await nextTick()
        expect(item('Left')).toHaveAttribute('tabindex', '-1')
        expect(item('Right')).toHaveAttribute('tabindex', '0')
        const user = userEvent.setup()
        await user.tab()
        expect(item('Right')).toHaveFocus()
        await user.tab()
        expect(document.body).toHaveFocus()
    })

    it('moves focus with arrows, Home and End, without pressing', async () => {
        setup()
        await nextTick()
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(item('Center')).toHaveFocus()
        expect(item('Center')).toHaveAttribute('aria-pressed', 'false')
        await user.keyboard('{End}{ArrowRight}')
        expect(item('Left')).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(item('Right')).toHaveFocus()
        await user.keyboard('{Home} ')
        expect(item('Left')).toHaveAttribute('aria-pressed', 'true')
    })

    it('remembers the last focused item as the tab stop', async () => {
        setup()
        await nextTick()
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(item('Center')).toHaveAttribute('tabindex', '0')
        await user.tab()
        await user.tab({ shift: true })
        expect(item('Center')).toHaveFocus()
    })

    it('uses Up and Down when vertical, and stops at the ends with :loop="false"', async () => {
        setup({ orientation: 'vertical', loop: false })
        await nextTick()
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}{ArrowUp}')
        expect(item('Left')).toHaveFocus()
        await user.keyboard('{ArrowDown}')
        expect(item('Center')).toHaveFocus()
    })

    it('skips disabled items, and moves the tab stop off them', async () => {
        setup({}, [{ ...align[0], props: { disabled: true } }, align[1], align[2]])
        await nextTick()
        expect(item('Center')).toHaveAttribute('tabindex', '0')
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}{ArrowRight}')
        expect(item('Center')).toHaveFocus()
    })

    it('disables every item from the root', () => {
        setup({ disabled: true })
        expect(item('Left')).toBeDisabled()
        expect(screen.getByRole('group')).toHaveAttribute('data-disabled')
    })

    it('passes attributes, listeners and the state slot to the button', async () => {
        const focused: string[] = []
        render({
            render: () =>
                h(ToggleGroup, { type: 'single', 'aria-label': 'Alignment' }, () => [
                    h(
                        ToggleGroup.Item,
                        { value: 'left', class: 'item', onFocus: () => focused.push('left') },
                        { default: ({ pressed }: { pressed?: boolean }) => (pressed ? 'Left on' : 'Left off') },
                    ),
                ]),
        })
        const button = screen.getByRole('button')
        expect(button).toHaveClass('item')
        expect(button).toHaveTextContent('Left off')
        await userEvent.setup().click(button)
        expect(button).toHaveTextContent('Left on')
        expect(focused).toEqual(['left'])
    })

    it('renders on the server with every item reachable', async () => {
        const html = await renderToString(createSSRApp({ render: () => group({ defaultValue: 'center' }, align) }))
        expect(html).toContain('role="group"')
        expect(html).toMatch(/aria-pressed="true"[^>]*>Center</)
        expect(html).not.toContain('tabindex="-1"')
    })
})
