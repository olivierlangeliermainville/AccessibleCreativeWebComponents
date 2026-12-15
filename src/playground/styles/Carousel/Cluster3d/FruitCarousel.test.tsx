import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { axe } from 'jest-axe'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { FruitCarousel } from './FruitCarousel'
import { fruits } from './fruits'

beforeAll(() => {
    vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
    vi.stubGlobal('IntersectionObserver', class { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } })
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }))
})

describe('FruitCarousel', () => {
    it('has a slide per fruit, each with its name as a heading and its facts', () => {
        render(<FruitCarousel onSlideChange={() => {}} />)
        expect(screen.getByRole('region', { name: 'Fruit' })).toBeInTheDocument()
        for (const fruit of fruits) expect(screen.getByRole('heading', { name: fruit.name, hidden: true })).toBeInTheDocument()
        expect(screen.getAllByText('Energy', { selector: 'dt' })).toHaveLength(fruits.length)
    })

    it('tells the scene which fruit to show when the slide changes', async () => {
        const onSlideChange = vi.fn()
        render(<FruitCarousel onSlideChange={onSlideChange} />)
        await userEvent.setup().click(screen.getByRole('button', { name: /next/i }))
        expect(onSlideChange).toHaveBeenCalledWith(1)
    })

    it('has no axe violations', async () => {
        const { container } = render(<FruitCarousel onSlideChange={() => {}} />)
        expect((await axe(container)).violations).toEqual([])
    })
})
