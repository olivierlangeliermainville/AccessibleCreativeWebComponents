import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { TreeView } from './index'

const leaf = (value: string, text: string, extra: Record<string, unknown> = {}) => h(TreeView.Item, { value, ...extra }, () => text)
const branch = (value: string, text: string, children: ReturnType<typeof h>[]) =>
    h(TreeView.Item, { value }, () => [h(TreeView.ItemLabel, () => text), h(TreeView.Group, () => children)])

const files = (props: Record<string, unknown> = {}) =>
    h(TreeView, { 'aria-label': 'Files', ...props }, () => [
        branch('src', 'src', [branch('components', 'components', [leaf('button', 'Button.tsx'), leaf('card', 'Card.tsx')]), leaf('index', 'index.ts')]),
        branch('docs', 'docs', [leaf('guide', 'guide.md')]),
        leaf('readme', 'README.md', { disabled: true }),
    ])

const item = (name: string) => screen.getByRole('treeitem', { name })

describe('TreeView (Vue)', () => {
    it('is a named tree with levels, one tab stop and no axe violations', async () => {
        const { container } = render({ render: () => files({ defaultExpanded: ['src'] }) })
        await nextTick()
        expect(screen.getByRole('tree', { name: 'Files' })).toBeInTheDocument()
        expect(item('src')).toHaveAttribute('aria-expanded', 'true')
        expect(item('components')).toHaveAttribute('aria-level', '2')
        expect(item('index.ts')).not.toHaveAttribute('aria-expanded')
        expect(item('src')).toHaveAttribute('tabindex', '0')
        expect(item('docs')).toHaveAttribute('tabindex', '-1')
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('moves, opens and closes with the arrow keys', async () => {
        const user = userEvent.setup()
        render({ render: () => files() })
        await nextTick()
        await user.tab()
        expect(item('src')).toHaveFocus()
        await user.keyboard('{ArrowRight}{ArrowRight}')
        expect(item('components')).toHaveFocus()
        await user.keyboard('{ArrowDown}')
        expect(item('index.ts')).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(item('src')).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(item('src')).toHaveAttribute('aria-expanded', 'false')
        await user.keyboard('{End}')
        expect(item('README.md')).toHaveFocus()
        await user.keyboard('{Home}*')
        expect(item('docs')).toHaveAttribute('aria-expanded', 'true')
        await user.keyboard('g')
        expect(item('guide.md')).toHaveFocus()
    })

    it('chooses with Enter, Space and clicks, with v-model', async () => {
        const user = userEvent.setup()
        const selected = ref<string | null>(null)
        const expanded = ref<string[]>([])
        render({
            render: () =>
                files({
                    selected: selected.value,
                    'onUpdate:selected': (v: string) => (selected.value = v),
                    expanded: expanded.value,
                    'onUpdate:expanded': (v: string[]) => (expanded.value = v),
                }),
        })
        await nextTick()
        await user.tab()
        await user.keyboard('{Enter}')
        expect(selected.value).toBe('src')
        expect(expanded.value).toEqual(['src'])
        await user.keyboard('{ArrowDown} ')
        expect(selected.value).toBe('components')
        expect(expanded.value).toEqual(['src'])
        await user.click(screen.getByText('index.ts'))
        expect(selected.value).toBe('index')
        expect(item('index.ts')).toHaveFocus()
        expect(screen.getByText('index.ts').closest('[role="treeitem"]')).toHaveAttribute('aria-selected', 'true')
        await user.click(item('README.md'))
        expect(selected.value).toBe('index')
        expect(screen.getByText('src')).not.toHaveAttribute('data-focused')
        expect(screen.getByText('README.md')).toHaveFocus()
    })

    it('warns in development when the tree has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render({ render: () => h(TreeView, () => leaf('a', 'A')) })
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('TreeView has no accessible name'))
        warn.mockRestore()
    })
})
