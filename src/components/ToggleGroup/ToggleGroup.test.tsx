import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { ToggleGroup, type ToggleGroupProps } from './index'

function setup(props: Partial<ToggleGroupProps> = {}, disabledCenter = false) {
    const groupProps = { type: 'single', 'aria-label': 'Alignment', ...props } as ToggleGroupProps
    return render(
        <ToggleGroup {...groupProps}>
            <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
            <ToggleGroup.Item value="center" disabled={disabledCenter}>Center</ToggleGroup.Item>
            <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
        </ToggleGroup>
    )
}

const item = (name: string) => screen.getByRole('button', { name })

describe('ToggleGroup', () => {
    it('has no axe violations', async () => {
        const { container } = setup({ defaultValue: 'left' })
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a named group of toggle buttons', () => {
        setup()
        expect(screen.getByRole('group', { name: 'Alignment' })).toBeInTheDocument()
        expect(item('Left')).toHaveAttribute('aria-pressed', 'false')
        expect(item('Left')).toHaveAttribute('type', 'button')
    })

    describe('single', () => {
        it('presses one item at a time', async () => {
            setup()
            const user = userEvent.setup()
            await user.click(item('Left'))
            expect(item('Left')).toHaveAttribute('aria-pressed', 'true')
            await user.click(item('Right'))
            expect(item('Right')).toHaveAttribute('aria-pressed', 'true')
            expect(item('Left')).toHaveAttribute('aria-pressed', 'false')
        })

        it('starts on defaultValue', () => {
            setup({ defaultValue: 'center' })
            expect(item('Center')).toHaveAttribute('aria-pressed', 'true')
            expect(item('Center')).toHaveAttribute('data-pressed')
        })

        it('releases the pressed item on click by default', async () => {
            const onValueChange = vi.fn()
            setup({ defaultValue: 'left', onValueChange } as Partial<ToggleGroupProps>)
            await userEvent.setup().click(item('Left'))
            expect(item('Left')).toHaveAttribute('aria-pressed', 'false')
            expect(onValueChange).toHaveBeenCalledWith(null)
        })

        it('keeps one pressed with allowEmpty={false}', async () => {
            const onValueChange = vi.fn()
            setup({ defaultValue: 'left', allowEmpty: false, onValueChange } as Partial<ToggleGroupProps>)
            await userEvent.setup().click(item('Left'))
            expect(item('Left')).toHaveAttribute('aria-pressed', 'true')
            expect(onValueChange).not.toHaveBeenCalled()
        })

        it('works controlled', async () => {
            function Controlled() {
                const [value, setValue] = useState<string | null>('left')
                return (
                    <>
                        <p>Aligned {String(value)}</p>
                        <ToggleGroup type="single" aria-label="Alignment" value={value} onValueChange={setValue}>
                            <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
                            <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
                        </ToggleGroup>
                    </>
                )
            }
            render(<Controlled />)
            await userEvent.setup().click(item('Right'))
            expect(screen.getByText('Aligned right')).toBeInTheDocument()
            expect(item('Right')).toHaveAttribute('aria-pressed', 'true')
        })

        it('stays put when controlled and the parent ignores the change', async () => {
            setup({ value: 'left', onValueChange: () => {} } as Partial<ToggleGroupProps>)
            await userEvent.setup().click(item('Right'))
            expect(item('Left')).toHaveAttribute('aria-pressed', 'true')
            expect(item('Right')).toHaveAttribute('aria-pressed', 'false')
        })
    })

    describe('multiple', () => {
        function multiple(props: Partial<ToggleGroupProps> = {}) {
            const groupProps = { type: 'multiple', 'aria-label': 'Formatting', ...props } as ToggleGroupProps
            return render(
                <ToggleGroup {...groupProps}>
                    <ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
                    <ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
                    <ToggleGroup.Item value="underline">Underline</ToggleGroup.Item>
                </ToggleGroup>
            )
        }

        it('presses items on their own', async () => {
            const onValueChange = vi.fn()
            multiple({ onValueChange } as Partial<ToggleGroupProps>)
            const user = userEvent.setup()
            await user.click(item('Bold'))
            await user.click(item('Italic'))
            expect(item('Bold')).toHaveAttribute('aria-pressed', 'true')
            expect(item('Italic')).toHaveAttribute('aria-pressed', 'true')
            expect(onValueChange).toHaveBeenLastCalledWith(['bold', 'italic'])
            await user.click(item('Bold'))
            expect(item('Bold')).toHaveAttribute('aria-pressed', 'false')
            expect(onValueChange).toHaveBeenLastCalledWith(['italic'])
        })

        it('starts on defaultValue', () => {
            multiple({ defaultValue: ['bold', 'underline'] } as Partial<ToggleGroupProps>)
            expect(item('Bold')).toHaveAttribute('aria-pressed', 'true')
            expect(item('Italic')).toHaveAttribute('aria-pressed', 'false')
            expect(item('Underline')).toHaveAttribute('aria-pressed', 'true')
        })
    })

    describe('keyboard', () => {
        it('is one tab stop: the pressed item, or the first one', async () => {
            setup({ defaultValue: 'right' })
            expect(item('Left')).toHaveAttribute('tabindex', '-1')
            expect(item('Right')).toHaveAttribute('tabindex', '0')
            const user = userEvent.setup()
            await user.tab()
            expect(item('Right')).toHaveFocus()
            await user.tab()
            expect(document.body).toHaveFocus()
        })

        it('falls back to the first item when nothing is pressed', () => {
            setup()
            expect(item('Left')).toHaveAttribute('tabindex', '0')
            expect(item('Center')).toHaveAttribute('tabindex', '-1')
        })

        it('moves focus with arrows, Home and End, without pressing', async () => {
            setup()
            const user = userEvent.setup()
            await user.tab()
            await user.keyboard('{ArrowRight}')
            expect(item('Center')).toHaveFocus()
            expect(item('Center')).toHaveAttribute('aria-pressed', 'false')
            await user.keyboard('{End}')
            expect(item('Right')).toHaveFocus()
            await user.keyboard('{ArrowRight}')
            expect(item('Left')).toHaveFocus()
            await user.keyboard('{ArrowLeft}')
            expect(item('Right')).toHaveFocus()
            await user.keyboard('{Home}')
            expect(item('Left')).toHaveFocus()
        })

        it('presses with Space and Enter', async () => {
            setup()
            const user = userEvent.setup()
            await user.tab()
            await user.keyboard(' ')
            expect(item('Left')).toHaveAttribute('aria-pressed', 'true')
            await user.keyboard('{ArrowRight}{Enter}')
            expect(item('Center')).toHaveAttribute('aria-pressed', 'true')
        })

        it('remembers the last focused item as the tab stop', async () => {
            setup()
            const user = userEvent.setup()
            await user.tab()
            await user.keyboard('{ArrowRight}')
            expect(item('Center')).toHaveAttribute('tabindex', '0')
            expect(item('Left')).toHaveAttribute('tabindex', '-1')
            await user.tab()
            await user.tab({ shift: true })
            expect(item('Center')).toHaveFocus()
        })

        it('stops at the ends with loop={false}', async () => {
            setup({ loop: false })
            const user = userEvent.setup()
            await user.tab()
            await user.keyboard('{ArrowLeft}')
            expect(item('Left')).toHaveFocus()
            await user.keyboard('{End}{ArrowRight}')
            expect(item('Right')).toHaveFocus()
        })

        it('uses Up and Down when vertical', async () => {
            setup({ orientation: 'vertical' })
            const user = userEvent.setup()
            await user.tab()
            await user.keyboard('{ArrowRight}')
            expect(item('Left')).toHaveFocus()
            await user.keyboard('{ArrowDown}')
            expect(item('Center')).toHaveFocus()
            await user.keyboard('{ArrowUp}')
            expect(item('Left')).toHaveFocus()
        })

        it('skips disabled items', async () => {
            setup({}, true)
            const user = userEvent.setup()
            await user.tab()
            await user.keyboard('{ArrowRight}')
            expect(item('Right')).toHaveFocus()
        })

        it('moves the tab stop off a disabled first item', () => {
            render(
                <ToggleGroup type="single" aria-label="Alignment">
                    <ToggleGroup.Item value="left" disabled>Left</ToggleGroup.Item>
                    <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
                </ToggleGroup>
            )
            expect(item('Right')).toHaveAttribute('tabindex', '0')
        })
    })

    it('disables every item from the root', async () => {
        setup({ disabled: true })
        expect(item('Left')).toBeDisabled()
        expect(item('Right')).toBeDisabled()
        expect(screen.getByRole('group')).toHaveAttribute('data-disabled')
    })

    it('keeps aria-disabled items reachable with focusableWhenDisabled', async () => {
        render(
            <ToggleGroup type="single" aria-label="Alignment">
                <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
                <ToggleGroup.Item value="center" disabled focusableWhenDisabled>Center</ToggleGroup.Item>
            </ToggleGroup>
        )
        const user = userEvent.setup()
        await user.tab()
        await user.keyboard('{ArrowRight}')
        expect(item('Center')).toHaveFocus()
        expect(item('Center')).toHaveAttribute('aria-disabled', 'true')
        await user.keyboard(' ')
        expect(item('Center')).toHaveAttribute('aria-pressed', 'false')
    })

    it('cancels a press when onClick calls preventDefault', async () => {
        render(
            <ToggleGroup type="single" aria-label="Alignment">
                <ToggleGroup.Item value="left" onClick={(e) => e.preventDefault()}>Left</ToggleGroup.Item>
            </ToggleGroup>
        )
        await userEvent.setup().click(item('Left'))
        expect(item('Left')).toHaveAttribute('aria-pressed', 'false')
    })

    it('passes className functions the pressed state', async () => {
        render(
            <ToggleGroup type="single" aria-label="Alignment">
                <ToggleGroup.Item value="left" className={({ pressed }) => (pressed ? 'on' : 'off')}>Left</ToggleGroup.Item>
            </ToggleGroup>
        )
        expect(item('Left')).toHaveClass('off')
        await userEvent.setup().click(item('Left'))
        expect(item('Left')).toHaveClass('on')
    })
})
