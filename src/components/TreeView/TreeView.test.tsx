import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { TreeView, type TreeViewProps } from './index'

// src/
//   components/
//     Button.tsx
//     Card.tsx
//   index.ts
// docs/
//   guide.md
// README.md
function Files(props: Partial<TreeViewProps>) {
    return (
        <TreeView aria-label="Files" {...props}>
            <TreeView.Item value="src">
                <TreeView.ItemLabel>src</TreeView.ItemLabel>
                <TreeView.Group>
                    <TreeView.Item value="components">
                        <TreeView.ItemLabel>components</TreeView.ItemLabel>
                        <TreeView.Group>
                            <TreeView.Item value="button">Button.tsx</TreeView.Item>
                            <TreeView.Item value="card">Card.tsx</TreeView.Item>
                        </TreeView.Group>
                    </TreeView.Item>
                    <TreeView.Item value="index">index.ts</TreeView.Item>
                </TreeView.Group>
            </TreeView.Item>
            <TreeView.Item value="docs">
                <TreeView.ItemLabel>docs</TreeView.ItemLabel>
                <TreeView.Group>
                    <TreeView.Item value="guide">guide.md</TreeView.Item>
                </TreeView.Group>
            </TreeView.Item>
            <TreeView.Item value="readme" disabled>
                README.md
            </TreeView.Item>
        </TreeView>
    )
}

const item = (name: string) => screen.getByRole('treeitem', { name })

describe('TreeView', () => {
    it('has no axe violations, closed or open', async () => {
        const { container, unmount } = render(<Files />)
        expect((await axe(container)).violations).toHaveLength(0)
        unmount()
        const open = render(<Files defaultExpanded={['src', 'components']} defaultSelected="card" />)
        expect((await axe(open.container)).violations).toHaveLength(0)
    })

    it('names items by their own label, with level, state and one tab stop', () => {
        render(<Files defaultExpanded={['src']} />)
        expect(screen.getByRole('tree', { name: 'Files' })).toBeInTheDocument()
        const src = item('src')
        expect(src).toHaveAttribute('aria-expanded', 'true')
        expect(src).toHaveAttribute('aria-level', '1')
        expect(item('components')).toHaveAttribute('aria-level', '2')
        expect(item('components')).toHaveAttribute('aria-expanded', 'false')
        expect(item('index.ts')).not.toHaveAttribute('aria-expanded')
        expect(src).toHaveAttribute('tabindex', '0')
        expect(item('docs')).toHaveAttribute('tabindex', '-1')
        // Closed groups are hidden
        expect(screen.queryByRole('treeitem', { name: 'Button.tsx' })).toBeNull()
    })

    it('moves with Up/Down/Home/End through visible items only', async () => {
        const user = userEvent.setup()
        render(<Files defaultExpanded={['src']} />)
        await user.tab()
        expect(item('src')).toHaveFocus()
        await user.keyboard('{ArrowDown}')
        expect(item('components')).toHaveFocus()
        expect(item('components')).toHaveAttribute('tabindex', '0')
        expect(item('src')).toHaveAttribute('tabindex', '-1')
        await user.keyboard('{ArrowDown}{ArrowDown}')
        expect(item('docs')).toHaveFocus()
        await user.keyboard('{End}')
        expect(item('README.md')).toHaveFocus()
        await user.keyboard('{ArrowDown}')
        expect(item('README.md')).toHaveFocus()
        await user.keyboard('{Home}')
        expect(item('src')).toHaveFocus()
    })

    it('Right opens, then goes to the first child; Left closes, then goes to the parent', async () => {
        const user = userEvent.setup()
        const onExpandedChange = vi.fn()
        render(<Files onExpandedChange={onExpandedChange} />)
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(item('src')).toHaveAttribute('aria-expanded', 'true')
        expect(item('src')).toHaveFocus()
        await user.keyboard('{ArrowRight}')
        expect(item('components')).toHaveFocus()
        await user.keyboard('{ArrowRight}{ArrowRight}')
        expect(item('Button.tsx')).toHaveFocus()
        // A leaf: Right does nothing
        await user.keyboard('{ArrowRight}')
        expect(item('Button.tsx')).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(item('components')).toHaveFocus()
        await user.keyboard('{ArrowLeft}')
        expect(item('components')).toHaveAttribute('aria-expanded', 'false')
        await user.keyboard('{ArrowLeft}')
        expect(item('src')).toHaveFocus()
        expect(onExpandedChange).toHaveBeenLastCalledWith(['src'])
    })

    it('mirrors Left and Right in right-to-left pages', async () => {
        const user = userEvent.setup()
        render(
            <div dir="rtl" style={{ direction: 'rtl' }}>
                <Files />
            </div>
        )
        await user.tab()
        await user.keyboard('{ArrowLeft}')
        expect(item('src')).toHaveAttribute('aria-expanded', 'true')
        await user.keyboard('{ArrowRight}')
        expect(item('src')).toHaveAttribute('aria-expanded', 'false')
    })

    it('Enter and Space choose; Enter and a click also toggle; disabled items are not chosen', async () => {
        const user = userEvent.setup()
        const onSelectedChange = vi.fn()
        render(<Files onSelectedChange={onSelectedChange} />)
        await user.tab()
        await user.keyboard('{Enter}')
        expect(item('src')).toHaveAttribute('aria-selected', 'true')
        expect(item('src')).toHaveAttribute('aria-expanded', 'true')
        await user.keyboard('{ArrowDown} ')
        expect(item('components')).toHaveAttribute('aria-selected', 'true')
        expect(item('components')).toHaveAttribute('aria-expanded', 'false')
        expect(item('src')).not.toHaveAttribute('aria-selected')
        await user.click(screen.getByText('docs'))
        expect(item('docs')).toHaveFocus()
        expect(item('docs')).toHaveAttribute('aria-expanded', 'true')
        await user.click(screen.getByText('guide.md'))
        // The click on a child doesn't toggle its parent
        expect(item('docs')).toHaveAttribute('aria-expanded', 'true')
        expect(item('guide.md')).toHaveAttribute('aria-selected', 'true')
        await user.click(item('README.md'))
        expect(item('README.md')).toHaveFocus()
        expect(item('README.md')).not.toHaveAttribute('aria-selected')
        expect(onSelectedChange.mock.calls).toEqual([['src'], ['components'], ['docs'], ['guide']])
    })

    it('* opens every sibling, and letters jump by label', async () => {
        const user = userEvent.setup()
        render(<Files />)
        await user.tab()
        await user.keyboard('*')
        expect(item('src')).toHaveAttribute('aria-expanded', 'true')
        expect(item('docs')).toHaveAttribute('aria-expanded', 'true')
        await user.keyboard('d')
        expect(item('docs')).toHaveFocus()
        // Let the search reset, then a new letter
        await new Promise((resolve) => setTimeout(resolve, 600))
        await user.keyboard('g')
        expect(item('guide.md')).toHaveFocus()
    })

    it('starts the tab stop on the chosen item, and can be controlled', async () => {
        const user = userEvent.setup()
        function Controlled() {
            const [selected, setSelected] = useState<string | null>('docs')
            const [open, setOpen] = useState<string[]>([])
            return (
                <>
                    <Files selected={selected} onSelectedChange={setSelected} expanded={open} onExpandedChange={setOpen} />
                    <p>
                        {selected} / {open.join(',')}
                    </p>
                </>
            )
        }
        render(<Controlled />)
        expect(item('docs')).toHaveAttribute('tabindex', '0')
        await user.tab()
        expect(item('docs')).toHaveFocus()
        await user.keyboard('{ArrowRight}{ArrowDown}{Enter}')
        expect(screen.getByText('guide / docs')).toBeInTheDocument()
    })

    it('marks the label of the focused item for styling', async () => {
        const user = userEvent.setup()
        render(<Files />)
        await user.tab()
        expect(screen.getByText('src')).toHaveAttribute('data-focused')
        expect(screen.getByText('docs')).not.toHaveAttribute('data-focused')
        await user.tab()
        expect(screen.getByText('src')).not.toHaveAttribute('data-focused')
    })

    it('warns in development when the tree has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(
            <TreeView>
                <TreeView.Item value="a">A</TreeView.Item>
            </TreeView>
        )
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('TreeView has no accessible name'))
        warn.mockRestore()
    })
})
