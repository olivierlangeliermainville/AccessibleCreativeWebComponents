import { render, screen } from '@testing-library/react'
import { axe } from 'jest-axe'
import { describe, it, expect } from 'vitest'
import { Meter, type MeterProps } from './index'
import { level, percent } from './range'

function setup(props: Partial<MeterProps> = {}) {
    return render(
        <Meter value={72} {...props}>
            <Meter.Label>Disk usage</Meter.Label>
            <Meter.Indicator className="fill" />
            <Meter.Value />
        </Meter>
    )
}

describe('Meter', () => {
    it('has no axe violations', async () => {
        const { container } = setup({ valueText: '72 of 100 GB used' })
        expect((await axe(container)).violations).toHaveLength(0)
    })

    it('is a named meter with its range', () => {
        setup()
        const meter = screen.getByRole('meter', { name: 'Disk usage' })
        expect(meter).toHaveAttribute('aria-valuenow', '72')
        expect(meter).toHaveAttribute('aria-valuemin', '0')
        expect(meter).toHaveAttribute('aria-valuemax', '100')
        expect(meter).not.toHaveAttribute('aria-valuetext')
    })

    it('says valueText instead of the number, and shows it', () => {
        setup({ valueText: '72 of 100 GB used' })
        expect(screen.getByRole('meter')).toHaveAttribute('aria-valuetext', '72 of 100 GB used')
        expect(screen.getByText('72 of 100 GB used')).toHaveAttribute('aria-hidden', 'true')
    })

    it('sizes the indicator from the value within the range', () => {
        setup({ value: 30, min: 10, max: 50 })
        const meter = screen.getByRole('meter')
        expect(meter.style.getPropertyValue('--meter-percent')).toBe('50%')
        expect(meter.querySelector('[data-meter-indicator]')?.getAttribute('style')).toContain('var(--meter-percent)')
        expect(screen.getByText('50%')).toBeInTheDocument()
    })

    it('can be named with aria-label instead', () => {
        render(<Meter value={3} max={5} aria-label="Battery" />)
        expect(screen.getByRole('meter', { name: 'Battery' })).toBeInTheDocument()
    })

    it('sets data-level from low, high and optimum', () => {
        const { rerender } = render(<Meter aria-label="Battery" value={90} low={20} high={80} optimum={100} />)
        expect(screen.getByRole('meter')).toHaveAttribute('data-level', 'optimum')
        rerender(<Meter aria-label="Battery" value={50} low={20} high={80} optimum={100} />)
        expect(screen.getByRole('meter')).toHaveAttribute('data-level', 'suboptimum')
        rerender(<Meter aria-label="Battery" value={10} low={20} high={80} optimum={100} />)
        expect(screen.getByRole('meter')).toHaveAttribute('data-level', 'poor')
        rerender(<Meter aria-label="Battery" value={10} />)
        expect(screen.getByRole('meter')).not.toHaveAttribute('data-level')
    })

    it('gives Meter.Value a render function', () => {
        render(
            <Meter value={3} max={4} aria-label="Strength">
                <Meter.Value>{({ percent: p }) => `${p}/100`}</Meter.Value>
            </Meter>
        )
        expect(screen.getByText('75/100')).toBeInTheDocument()
    })
})

describe('meter math', () => {
    it('clamps the percentage and survives an empty range', () => {
        expect(percent({ value: 150, min: 0, max: 100 })).toBe(100)
        expect(percent({ value: -5, min: 0, max: 100 })).toBe(0)
        expect(percent({ value: 5, min: 10, max: 10 })).toBe(0)
    })

    it('follows the native <meter> regions', () => {
        // Lower is better (CPU load)
        const cpu = { min: 0, max: 100, low: 50, high: 80, optimum: 0 }
        expect(level({ ...cpu, value: 30 })).toBe('optimum')
        expect(level({ ...cpu, value: 60 })).toBe('suboptimum')
        expect(level({ ...cpu, value: 95 })).toBe('poor')
        // Middle is best
        const temp = { min: 0, max: 100, low: 40, high: 60, optimum: 50 }
        expect(level({ ...temp, value: 50 })).toBe('optimum')
        expect(level({ ...temp, value: 10 })).toBe('suboptimum')
        expect(level({ ...temp, value: 90 })).toBe('suboptimum')
    })
})
