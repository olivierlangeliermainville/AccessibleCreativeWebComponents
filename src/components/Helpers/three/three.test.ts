import { vi } from 'vitest'
import { BoxGeometry, Mesh, MeshBasicMaterial, Texture } from 'three'
import { createThreeScene, isWebGLAvailable } from './three'

// jsdom has no WebGL, so the renderer is a fake that records what it is asked to do
vi.mock('three', async (importOriginal) => {
    const three = await importOriginal<typeof import('three')>()
    class FakeRenderer {
        domElement = document.createElement('canvas')
        outputColorSpace = ''
        loop: ((now: number) => void) | null = null
        setPixelRatio = vi.fn()
        setSize = vi.fn()
        render = vi.fn()
        dispose = vi.fn()
        setAnimationLoop(callback: ((now: number) => void) | null) {
            this.loop = callback
        }
    }
    return { ...three, WebGLRenderer: FakeRenderer }
})

type FakeRenderer = { loop: ((now: number) => void) | null; render: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn>; setSize: ReturnType<typeof vi.fn> }

let onIntersect: (entries: { isIntersecting: boolean }[]) => void
let reduced: boolean
let motionListener: (() => void) | undefined

beforeEach(() => {
    reduced = false
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
    vi.stubGlobal(
        'IntersectionObserver',
        class {
            constructor(callback: typeof onIntersect) {
                onIntersect = callback
            }
            observe() {}
            disconnect() {}
        },
    )
    vi.stubGlobal('matchMedia', () => ({
        get matches() {
            return reduced
        },
        addEventListener: (_: string, listener: () => void) => (motionListener = listener),
        removeEventListener: vi.fn(),
    }))
})
afterEach(() => vi.unstubAllGlobals())

function container(width = 400, height = 200) {
    const element = document.createElement('div')
    Object.defineProperty(element, 'clientWidth', { value: width })
    Object.defineProperty(element, 'clientHeight', { value: height })
    document.body.appendChild(element)
    return element
}

describe('createThreeScene', () => {
    it('puts a canvas in the container, sized to it', () => {
        const box = container()
        const three = createThreeScene(box)
        const renderer = three.renderer as unknown as FakeRenderer

        expect(box.querySelector('canvas')).toBe(three.canvas)
        expect(renderer.setSize).toHaveBeenCalledWith(400, 200, false)
        expect(three.camera.aspect).toBe(2)
        expect(three.camera.position.z).toBe(5)
    })

    it('hides a decorative canvas, and labels one that has a label', () => {
        expect(createThreeScene(container()).canvas.getAttribute('aria-hidden')).toBe('true')
        const labelled = createThreeScene(container(), { label: 'Spinning cube' }).canvas
        expect(labelled.getAttribute('role')).toBe('img')
        expect(labelled.getAttribute('aria-label')).toBe('Spinning cube')
    })

    it('calls onFrame with time and delta, and stops', () => {
        const three = createThreeScene(container())
        const renderer = three.renderer as unknown as FakeRenderer
        const onFrame = vi.fn()

        three.start(onFrame)
        renderer.loop!(1000)
        renderer.loop!(1050)
        expect(onFrame).toHaveBeenLastCalledWith({ time: 0.05, delta: 0.05 })

        three.stop()
        expect(renderer.loop).toBeNull()
    })

    it('pauses off-screen and resumes on screen', () => {
        const three = createThreeScene(container())
        const renderer = three.renderer as unknown as FakeRenderer
        three.start()

        onIntersect([{ isIntersecting: false }])
        expect(renderer.loop).toBeNull()
        onIntersect([{ isIntersecting: true }])
        expect(renderer.loop).not.toBeNull()
    })

    it('draws once instead of looping with reduced motion, unless told it may animate', () => {
        reduced = true
        const still = createThreeScene(container())
        still.start()
        expect((still.renderer as unknown as FakeRenderer).loop).toBeNull()

        const allowed = createThreeScene(container(), { animateWithReducedMotion: true })
        allowed.start()
        expect((allowed.renderer as unknown as FakeRenderer).loop).not.toBeNull()
    })

    it('reacts when reduced motion is turned on while running', () => {
        const three = createThreeScene(container())
        three.start()
        reduced = true
        motionListener!()
        expect((three.renderer as unknown as FakeRenderer).loop).toBeNull()
    })

    it('frees geometry, materials and textures, and removes the canvas on dispose', () => {
        const box = container()
        const three = createThreeScene(box)
        const geometry = new BoxGeometry()
        const map = new Texture()
        const material = new MeshBasicMaterial({ map })
        three.scene.add(new Mesh(geometry, material))
        const spies = [geometry, material, map].map((thing) => vi.spyOn(thing, 'dispose'))

        three.start()
        three.dispose()

        spies.forEach((spy) => expect(spy).toHaveBeenCalled())
        expect((three.renderer as unknown as FakeRenderer).dispose).toHaveBeenCalled()
        expect((three.renderer as unknown as FakeRenderer).loop).toBeNull()
        expect(box.querySelector('canvas')).toBeNull()
    })
})

describe('isWebGLAvailable', () => {
    it('is false when the browser gives no WebGL 2 context', () => {
        // jsdom has no WebGL at all
        expect(isWebGLAvailable()).toBe(false)
    })
})
