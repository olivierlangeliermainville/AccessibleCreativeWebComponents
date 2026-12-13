import { vi } from 'vitest'
import { watchPointer, type PointerOptions, type PointerPosition } from './pointer'

// Run each animation frame straight away so positions are reported synchronously
beforeEach(() => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
        callback(0)
        return 1
    })
})
afterEach(() => vi.restoreAllMocks())

function box(left: number, top: number, width: number, height: number) {
    const element = document.createElement('div')
    element.getBoundingClientRect = () => ({ left, top, width, height }) as DOMRect
    return element
}

function positionAt(clientX: number, clientY: number, options: PointerOptions) {
    let position: PointerPosition | undefined
    const stop = watchPointer((p) => (position = p), options)
    window.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }))
    stop()
    return position
}

describe('watchPointer', () => {
    const element = box(100, 50, 200, 100) // x 100..300, y 50..150

    it('reports pixels from the box top-left', () => {
        expect(positionAt(150, 75, { element })).toEqual({ x: 50, y: 25, inside: true })
    })

    it('measures against the viewport by default', () => {
        expect(positionAt(10, 20, {})).toEqual({ x: 10, y: 20, inside: true })
    })

    it('reports -1..1 with 0 at the centre', () => {
        expect(positionAt(200, 100, { element, unit: 'center' })).toEqual({ x: 0, y: 0, inside: true })
        expect(positionAt(100, 150, { element, unit: 'center' })).toEqual({ x: -1, y: 1, inside: true })
    })

    it('maps to a custom range, on both axes or per axis', () => {
        expect(positionAt(150, 75, { element, unit: [0, 100] })).toEqual({ x: 25, y: 25, inside: true })
        expect(positionAt(150, 75, { element, unit: { x: [0, 1], y: [10, -10] } })).toEqual({
            x: 0.25,
            y: 5,
            inside: true,
        })
    })

    it('clamps outside the box unless told not to', () => {
        expect(positionAt(400, 0, { element, unit: 'center' })).toEqual({ x: 1, y: -1, inside: false })
        expect(positionAt(400, 50, { element, clamp: false })).toEqual({ x: 300, y: 0, inside: false })
    })

    it('stops reporting after stop()', () => {
        const onChange = vi.fn()
        watchPointer(onChange)()
        window.dispatchEvent(new MouseEvent('pointermove', { clientX: 1, clientY: 1 }))
        expect(onChange).not.toHaveBeenCalled()
    })
})
