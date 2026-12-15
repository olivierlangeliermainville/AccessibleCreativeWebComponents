import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, expect, it, vi } from 'vitest'
import { GuiButton, GuiFolder, GuiPanel, GuiReadouts, GuiSlider, GuiToggle, usePolled } from '.'

function Panel(props: { onSpeed?: (v: number) => void; onCount?: (v: number) => void; onPaused?: (v: boolean) => void; onDrop?: () => void }) {
    return (
        <GuiPanel title="Scene controls">
            <GuiFolder title="Physics">
                <GuiSlider label="Speed" value={1} min={0} max={3} step={0.5} format={(v) => `${v}×`} onChange={props.onSpeed} />
                <GuiSlider label="Count" value={4} min={1} max={10} onCommit={props.onCount} />
                <GuiToggle label="Paused" checked={false} onChange={props.onPaused ?? (() => {})} />
                <GuiButton onClick={props.onDrop ?? (() => {})}>Drop again</GuiButton>
            </GuiFolder>
            <GuiReadouts items={[{ label: 'FPS', value: 60 }]} />
        </GuiPanel>
    )
}

describe('GuiPanel', () => {
    it('starts closed, and its title opens it', async () => {
        const user = userEvent.setup()
        render(<Panel />)
        const trigger = screen.getByRole('button', { name: 'Scene controls' })
        expect(trigger).toHaveAttribute('aria-expanded', 'false')
        expect(screen.queryByRole('slider')).not.toBeInTheDocument()

        await user.click(trigger)
        expect(trigger).toHaveAttribute('aria-expanded', 'true')
        expect(screen.getByRole('group', { name: 'Physics' })).toBeInTheDocument()
    })

    it('has no axe violations when open', async () => {
        const { container } = render(<Panel />)
        await userEvent.setup().click(screen.getByRole('button', { name: 'Scene controls' }))
        expect((await axe(container)).violations).toEqual([])
    })
})

describe('GuiSlider', () => {
    it('is named by its label and reads its value in the given format', async () => {
        render(<Panel />)
        await userEvent.setup().click(screen.getByRole('button', { name: 'Scene controls' }))
        const speed = screen.getByRole('slider', { name: 'Speed' })
        expect(speed).toHaveAttribute('aria-valuetext', '1×')
    })

    it('calls onChange as it moves, and onCommit once it is done', async () => {
        const user = userEvent.setup()
        const onSpeed = vi.fn()
        const onCount = vi.fn()
        render(<Panel onSpeed={onSpeed} onCount={onCount} />)
        await user.click(screen.getByRole('button', { name: 'Scene controls' }))

        screen.getByRole('slider', { name: 'Speed' }).focus()
        await user.keyboard('{ArrowRight}')
        expect(onSpeed).toHaveBeenCalledWith(1.5)

        const count = screen.getByRole('slider', { name: 'Count' })
        count.focus()
        await user.keyboard('{ArrowRight}')
        expect(onCount).toHaveBeenCalledWith(5)
        expect(count).toHaveAttribute('aria-valuenow', '5') // moves even though only onCommit is given
    })
})

describe('GuiToggle and GuiButton', () => {
    it('toggle is a switch named by its label; button runs its action', async () => {
        const user = userEvent.setup()
        const onPaused = vi.fn()
        const onDrop = vi.fn()
        render(<Panel onPaused={onPaused} onDrop={onDrop} />)
        await user.click(screen.getByRole('button', { name: 'Scene controls' }))

        await user.click(screen.getByRole('switch', { name: 'Paused' }))
        expect(onPaused).toHaveBeenCalledWith(true)
        await user.click(screen.getByRole('button', { name: 'Drop again' }))
        expect(onDrop).toHaveBeenCalledOnce()
    })
})

describe('GuiReadouts', () => {
    it('lists each name with its value', async () => {
        render(<GuiReadouts items={[{ label: 'FPS', value: 60 }, { label: 'Bodies', value: '19 (3)' }]} />)
        expect(screen.getByText('FPS').tagName).toBe('DT')
        expect(screen.getByText('19 (3)').tagName).toBe('DD')
    })
})

describe('usePolled', () => {
    it('reads again on every interval', () => {
        vi.useFakeTimers()
        let n = 0
        const read = () => n
        function Show() {
            return <span>{usePolled(read, 100)}</span>
        }
        render(<Show />)
        expect(screen.getByText('0')).toBeInTheDocument()
        n = 7
        act(() => vi.advanceTimersByTime(100))
        expect(screen.getByText('7')).toBeInTheDocument()
        vi.useRealTimers()
    })
})
