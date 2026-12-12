import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { Slider, type SliderProps } from './index'
import { closestThumb, keyValue, pointerValue, setThumb, snap } from './logic'

function Volume(props: Partial<SliderProps>) {
    return (
        <Slider defaultValue={[40]} {...props}>
            <Slider.Label>Volume</Slider.Label>
            <Slider.Track data-testid="track">
                <Slider.Range />
                <Slider.Thumb />
            </Slider.Track>
        </Slider>
    )
}

function Price(props: Partial<SliderProps>) {
    return (
        <Slider defaultValue={[20, 80]} getValueText={(v) => `$${v}`} {...props}>
            <Slider.Label>Price</Slider.Label>
            <Slider.Track data-testid="track">
                <Slider.Range data-testid="range" />
                <Slider.Thumb index={0} aria-label="Minimum price" />
                <Slider.Thumb index={1} aria-label="Maximum price" />
            </Slider.Track>
        </Slider>
    )
}

// jsdom has no layout: give the track a 200px box at x = 100
function sizeTrack() {
    const track = screen.getByTestId('track')
    track.getBoundingClientRect = () => ({ left: 100, top: 0, width: 200, height: 10, right: 300, bottom: 10, x: 100, y: 0, toJSON: () => ({}) })
    return track
}

describe('Slider', () => {
    it('has no axe violations, single or multi-thumb, and no warnings', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const { container, unmount } = render(<Volume />)
        expect((await axe(container)).violations).toHaveLength(0)
        unmount()
        const multi = render(<Price />)
        expect((await axe(multi.container)).violations).toHaveLength(0)
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })

    it('is a labelled slider with its value and range', () => {
        render(<Volume />)
        const thumb = screen.getByRole('slider', { name: 'Volume' })
        expect(thumb).toHaveAttribute('aria-valuenow', '40')
        expect(thumb).toHaveAttribute('aria-valuemin', '0')
        expect(thumb).toHaveAttribute('aria-valuemax', '100')
        expect(thumb).toHaveAttribute('aria-orientation', 'horizontal')
        expect(thumb).toHaveAttribute('tabindex', '0')
        expect(thumb.style.left).toBe('40%')
    })

    it('steps with arrows, PageUp/PageDown and Home/End, and commits each key', async () => {
        const user = userEvent.setup()
        const onValueChange = vi.fn()
        const onValueCommit = vi.fn()
        render(<Volume onValueChange={onValueChange} onValueCommit={onValueCommit} step={5} />)
        const thumb = screen.getByRole('slider')
        thumb.focus()
        await user.keyboard('{ArrowRight}{ArrowUp}')
        expect(thumb).toHaveAttribute('aria-valuenow', '50')
        await user.keyboard('{ArrowLeft}{ArrowDown}')
        expect(thumb).toHaveAttribute('aria-valuenow', '40')
        await user.keyboard('{PageUp}')
        expect(thumb).toHaveAttribute('aria-valuenow', '50')
        await user.keyboard('{End}')
        expect(thumb).toHaveAttribute('aria-valuenow', '100')
        // Nothing to change at the end: no extra commit
        await user.keyboard('{ArrowRight}')
        await user.keyboard('{Home}')
        expect(thumb).toHaveAttribute('aria-valuenow', '0')
        expect(onValueChange).toHaveBeenLastCalledWith([0])
        expect(onValueCommit).toHaveBeenCalledTimes(7)
    })

    it('keeps thumbs from crossing, and each thumb says its bounds', async () => {
        const user = userEvent.setup()
        render(<Price minStepsBetweenThumbs={10} />)
        expect(screen.getByRole('group', { name: 'Price' })).toBeInTheDocument()
        const low = screen.getByRole('slider', { name: 'Minimum price' })
        const high = screen.getByRole('slider', { name: 'Maximum price' })
        expect(low).toHaveAttribute('aria-valuetext', '$20')
        expect(low).toHaveAttribute('aria-valuemax', '70')
        expect(high).toHaveAttribute('aria-valuemin', '30')
        low.focus()
        await user.keyboard('{End}')
        expect(low).toHaveAttribute('aria-valuenow', '70')
        await user.keyboard('{PageUp}')
        expect(low).toHaveAttribute('aria-valuenow', '70')
        expect(high).toHaveAttribute('aria-valuemin', '80')
        expect(screen.getByTestId('range').style.left).toBe('70%')
        expect(screen.getByTestId('range').style.right).toBe('20%')
    })

    it('moves the closest thumb on a press, then follows the drag', async () => {
        const user = userEvent.setup()
        const onValueCommit = vi.fn()
        render(<Price onValueCommit={onValueCommit} />)
        const track = sizeTrack()
        // x = 250 is 75% of the way: closest to the high thumb (80)
        await user.pointer([
            { keys: '[MouseLeft>]', target: track, coords: { clientX: 250 } },
            { target: track, coords: { clientX: 280 } },
            { keys: '[/MouseLeft]', target: track, coords: { clientX: 280 } },
        ])
        const high = screen.getByRole('slider', { name: 'Maximum price' })
        expect(high).toHaveAttribute('aria-valuenow', '90')
        expect(high).toHaveFocus()
        expect(onValueCommit).toHaveBeenCalledWith([20, 90])
        await user.pointer([{ keys: '[MouseLeft>]', target: track, coords: { clientX: 110 } }, { keys: '[/MouseLeft]' }])
        expect(screen.getByRole('slider', { name: 'Minimum price' })).toHaveAttribute('aria-valuenow', '5')
        // Outside the track: nothing moves
        await user.pointer([{ keys: '[MouseLeft>]', target: screen.getByText('Price'), coords: { clientX: 290 } }, { keys: '[/MouseLeft]' }])
        expect(high).toHaveAttribute('aria-valuenow', '90')
    })

    it('mirrors arrows and pointer in right-to-left pages', async () => {
        const user = userEvent.setup()
        render(
            <div dir="rtl" style={{ direction: 'rtl' }}>
                <Volume />
            </div>
        )
        const thumb = screen.getByRole('slider')
        expect(thumb.style.right).toBe('40%')
        thumb.focus()
        await user.keyboard('{ArrowLeft}')
        expect(thumb).toHaveAttribute('aria-valuenow', '41')
    })

    it('can be controlled', async () => {
        const user = userEvent.setup()
        function Controlled() {
            const [values, setValues] = useState([30])
            return (
                <>
                    <Volume value={values} onValueChange={setValues} />
                    <p>Now {values[0]}</p>
                </>
            )
        }
        render(<Controlled />)
        screen.getByRole('slider').focus()
        await user.keyboard('{ArrowUp}')
        expect(screen.getByText('Now 31')).toBeInTheDocument()
    })

    it('does nothing when disabled, and submits one input per thumb', async () => {
        const user = userEvent.setup()
        const { unmount } = render(<Volume disabled />)
        const thumb = screen.getByRole('slider')
        expect(thumb).not.toHaveAttribute('tabindex')
        expect(thumb).toHaveAttribute('aria-disabled', 'true')
        thumb.focus()
        await user.keyboard('{ArrowUp}')
        expect(thumb).toHaveAttribute('aria-valuenow', '40')
        unmount()

        render(
            <form aria-label="Filters">
                <Price name="price" />
            </form>
        )
        expect(new FormData(screen.getByRole('form') as HTMLFormElement).getAll('price')).toEqual(['20', '80'])
    })

    it('supports vertical sliders', async () => {
        const user = userEvent.setup()
        render(<Volume orientation="vertical" />)
        const thumb = screen.getByRole('slider')
        expect(thumb).toHaveAttribute('aria-orientation', 'vertical')
        expect(thumb.style.bottom).toBe('40%')
        thumb.focus()
        await user.keyboard('{ArrowUp}')
        expect(thumb).toHaveAttribute('aria-valuenow', '41')
    })

    it('warns in development when a thumb has no name', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        render(
            <Slider defaultValue={[1, 2]}>
                <Slider.Label>Range</Slider.Label>
                <Slider.Thumb index={0} />
                <Slider.Thumb index={1} aria-label="High" />
            </Slider>
        )
        expect(warn).toHaveBeenCalledTimes(1)
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('thumb 0 has no accessible name'))
        warn.mockRestore()
    })
})

describe('slider logic', () => {
    const config = { min: 0, max: 1, step: 0.1, largeStep: 0.5, minStepsBetweenThumbs: 0 }

    it('snaps without floating point noise', () => {
        expect(snap(0.30000000000000004, config)).toBe(0.3)
        expect(snap(0.74, config)).toBe(0.7)
        expect(snap(7, { min: 2, max: 20, step: 5 })).toBe(7)
        expect(snap(8, { min: 2, max: 20, step: 5 })).toBe(7)
    })

    it('keeps a thumb between its neighbours', () => {
        expect(setThumb([0.2, 0.5], 0, 0.9, config)).toEqual([0.5, 0.5])
        const same = [0.2, 0.5]
        expect(setThumb(same, 1, 0.5, config)).toBe(same)
    })

    it('maps keys and pointers', () => {
        const bounds = { min: 0, max: 1 }
        expect(keyValue('Tab', 0.5, config, bounds, false, 'horizontal')).toBeNull()
        expect(keyValue('ArrowLeft', 0.5, config, bounds, true, 'horizontal')).toBeCloseTo(0.6)
        expect(keyValue('ArrowLeft', 0.5, config, bounds, true, 'vertical')).toBeCloseTo(0.4)
        const rect = { left: 0, top: 0, width: 100, height: 100 }
        expect(pointerValue({ x: 25, y: 0 }, rect, config, false, 'horizontal')).toBe(0.25)
        expect(pointerValue({ x: 25, y: 0 }, rect, config, true, 'horizontal')).toBe(0.75)
        expect(pointerValue({ x: 0, y: 25 }, rect, config, false, 'vertical')).toBe(0.75)
    })

    it('picks the closest thumb, and the higher one when they overlap and the press is above', () => {
        expect(closestThumb([20, 80], 60)).toBe(1)
        expect(closestThumb([50, 50], 70)).toBe(1)
        expect(closestThumb([50, 50], 30)).toBe(0)
    })
})
