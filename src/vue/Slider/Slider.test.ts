import { render, screen } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { describe, it, expect, vi } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { Slider } from './index'

const price = (props: Record<string, unknown> = {}) =>
    h(Slider, { defaultValue: [20, 80], getValueText: (v: number) => `$${v}`, ...props }, () => [
        h(Slider.Label, () => 'Price'),
        h(Slider.Track, { 'data-testid': 'track' }, () => [
            h(Slider.Range, { 'data-testid': 'range' }),
            h(Slider.Thumb, { index: 0, 'aria-label': 'Minimum price' }),
            h(Slider.Thumb, { index: 1, 'aria-label': 'Maximum price' }),
        ]),
    ])

describe('Slider (Vue)', () => {
    it('is a labelled group of sliders, with no axe violations or warnings', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const { container } = render({ render: () => price() })
        await nextTick()
        expect(screen.getByRole('group', { name: 'Price' })).toBeInTheDocument()
        const low = screen.getByRole('slider', { name: 'Minimum price' })
        expect(low).toHaveAttribute('aria-valuenow', '20')
        expect(low).toHaveAttribute('aria-valuetext', '$20')
        expect(low).toHaveAttribute('aria-valuemax', '80')
        expect(low.style.left).toBe('20%')
        expect(screen.getByTestId('range').style.right).toBe('20%')
        expect((await axe(container)).violations).toHaveLength(0)
        expect(warn).not.toHaveBeenCalled()
        warn.mockRestore()
    })

    it('names a single thumb from Slider.Label and steps with keys', async () => {
        const user = userEvent.setup()
        const commits: number[][] = []
        render({
            render: () =>
                h(Slider, { defaultValue: [40], step: 5, 'onValue-commit': (v: number[]) => commits.push(v) }, () => [
                    h(Slider.Label, () => 'Volume'),
                    h(Slider.Track, () => [h(Slider.Range), h(Slider.Thumb)]),
                ]),
        })
        await nextTick()
        const thumb = screen.getByRole('slider', { name: 'Volume' })
        thumb.focus()
        await user.keyboard('{ArrowRight}{PageUp}')
        expect(thumb).toHaveAttribute('aria-valuenow', '55')
        await user.keyboard('{Home}{ArrowLeft}')
        expect(thumb).toHaveAttribute('aria-valuenow', '0')
        expect(commits).toEqual([[45], [55], [0]])
    })

    it('works with v-model:value and keeps thumbs apart', async () => {
        const user = userEvent.setup()
        const values = ref([20, 80])
        render({
            render: () => [
                price({ value: values.value, minStepsBetweenThumbs: 5, 'onUpdate:value': (v: number[]) => (values.value = v) }),
                h('p', values.value.join('-')),
            ],
        })
        screen.getByRole('slider', { name: 'Minimum price' }).focus()
        await user.keyboard('{End}')
        expect(screen.getByText('75-80')).toBeInTheDocument()
        expect(screen.getByRole('slider', { name: 'Maximum price' })).toHaveAttribute('aria-valuemin', '80')
    })

    it('moves the closest thumb on a press and follows the drag', async () => {
        const user = userEvent.setup()
        const commits: number[][] = []
        render({ render: () => price({ 'onValue-commit': (v: number[]) => commits.push(v) }) })
        await nextTick()
        const track = screen.getByTestId('track')
        track.getBoundingClientRect = () => ({ left: 100, top: 0, width: 200, height: 10, right: 300, bottom: 10, x: 100, y: 0, toJSON: () => ({}) })
        // x = 250 is 75% of the way: closest to the high thumb (80)
        await user.pointer([
            { keys: '[MouseLeft>]', target: track, coords: { clientX: 250 } },
            { target: track, coords: { clientX: 280 } },
            { keys: '[/MouseLeft]', target: track, coords: { clientX: 280 } },
        ])
        expect(screen.getByRole('slider', { name: 'Maximum price' })).toHaveAttribute('aria-valuenow', '90')
        expect(screen.getByRole('slider', { name: 'Maximum price' })).toHaveFocus()
        expect(commits).toEqual([[20, 90]])
    })

    it('lets @keydown cancel a key, respects disabled, and submits each value', async () => {
        const user = userEvent.setup()
        render({
            render: () =>
                h('form', { 'aria-label': 'Filters' }, [
                    h(Slider, { defaultValue: [10] }, () => h(Slider.Thumb, { 'aria-label': 'Cancelled', onKeydown: (e: KeyboardEvent) => e.preventDefault() })),
                    h(Slider, { defaultValue: [10], disabled: true }, () => h(Slider.Thumb, { 'aria-label': 'Off' })),
                    price({ name: 'price' }),
                ]),
        })
        screen.getByRole('slider', { name: 'Cancelled' }).focus()
        await user.keyboard('{ArrowUp}')
        expect(screen.getByRole('slider', { name: 'Cancelled' })).toHaveAttribute('aria-valuenow', '10')
        const off = screen.getByRole('slider', { name: 'Off' })
        expect(off).not.toHaveAttribute('tabindex')
        off.focus()
        await user.keyboard('{ArrowUp}')
        expect(off).toHaveAttribute('aria-valuenow', '10')
        expect(new FormData(screen.getByRole('form') as HTMLFormElement).getAll('price')).toEqual(['20', '80'])
    })
})
