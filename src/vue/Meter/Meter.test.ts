import { render, screen } from '@testing-library/vue'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { Meter } from './index'

describe('Meter (Vue)', () => {
    it('is a named meter with its range, and has no axe violations', async () => {
        const { container } = render({
            render: () =>
                h(Meter, { value: 72, valueText: '72 of 100 GB used' }, () => [
                    h(Meter.Label, () => 'Disk usage'),
                    h(Meter.Indicator, { class: 'fill' }),
                    h(Meter.Value),
                ]),
        })
        await nextTick()
        const meter = screen.getByRole('meter', { name: 'Disk usage' })
        expect(meter).toHaveAttribute('aria-valuenow', '72')
        expect(meter).toHaveAttribute('aria-valuemin', '0')
        expect(meter).toHaveAttribute('aria-valuemax', '100')
        expect(meter).toHaveAttribute('aria-valuetext', '72 of 100 GB used')
        expect(screen.getByText('72 of 100 GB used')).toHaveAttribute('aria-hidden', 'true')
        expect(meter.querySelector('.fill')).toHaveAttribute('data-meter-indicator')
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('follows the value: percent, level and slot', async () => {
        const value = ref(90)
        render({
            render: () =>
                h(Meter, { 'aria-label': 'Battery', value: value.value, low: 20, high: 80, optimum: 100 }, () =>
                    h(Meter.Value, null, { default: ({ percent }: { percent: number }) => `${percent} left` }),
                ),
        })
        const meter = screen.getByRole('meter', { name: 'Battery' })
        expect(meter).toHaveAttribute('data-level', 'optimum')
        expect(meter.style.getPropertyValue('--meter-percent')).toBe('90%')
        expect(screen.getByText('90 left')).toBeInTheDocument()
        value.value = 10
        await nextTick()
        expect(meter).toHaveAttribute('data-level', 'poor')
        expect(screen.getByText('10 left')).toBeInTheDocument()
    })

    it('throws when a part is used outside <Meter>', () => {
        expect(() => render(Meter.Value)).toThrow(/inside <Meter>/)
    })
})
