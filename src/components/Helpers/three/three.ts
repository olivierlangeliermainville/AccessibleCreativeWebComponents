// Three.js scene setup. Framework-neutral, shared by the React and Vue builds.

import {
    Color,
    Material,
    Mesh,
    PerspectiveCamera,
    Scene,
    SRGBColorSpace,
    Texture,
    WebGLRenderer,
    type ColorRepresentation,
    type Object3D,
    type WebGLRendererParameters,
} from 'three'

export type ThreeFrame = {
    time: number // seconds since start()
    delta: number // seconds since the last frame
}

export type ThreeSceneOptions = {
    // Text for the canvas (role="img"). Leave it out when the scene is decorative: it is then hidden from screen readers.
    label?: string
    camera?: {
        fov?: number // default 45
        near?: number // default 0.1
        far?: number // default 100
        position?: [x: number, y: number, z: number] // default [0, 0, 5]
    }
    background?: ColorRepresentation // default transparent, so the page shows through
    maxPixelRatio?: number // caps the device pixel ratio to keep big screens fast (default 2)
    renderer?: WebGLRendererParameters // passed to WebGLRenderer (default antialias on, alpha on)
    // With reduced motion asked for, the loop does not run: the scene is drawn once, and again on resize.
    // Set true only when onFrame does no movement of its own (e.g. it follows the pointer).
    animateWithReducedMotion?: boolean
}

export type ThreeScene = {
    scene: Scene
    camera: PerspectiveCamera
    renderer: WebGLRenderer
    canvas: HTMLCanvasElement
    /** Starts the render loop. `onFrame` runs before each frame is drawn. */
    start: (onFrame?: (frame: ThreeFrame) => void) => void
    /** Stops the render loop. The canvas keeps its last frame. */
    stop: () => void
    /** Draws one frame now, e.g. after changing the scene while the loop is stopped. */
    render: () => void
    /** Stops everything, frees GPU memory for the whole scene and removes the canvas. */
    dispose: () => void
}

const reducedMotionQuery = '(prefers-reduced-motion: reduce)'

/** Whether this browser can draw WebGL 2, which three.js needs. Check before createThreeScene to show a fallback instead. */
export function isWebGLAvailable(): boolean {
    try {
        return typeof WebGL2RenderingContext !== 'undefined' && !!document.createElement('canvas').getContext('webgl2')
    } catch {
        return false
    }
}

// Frees a material and every texture it holds
function disposeMaterial(material: Material) {
    for (const value of Object.values(material)) {
        if (value instanceof Texture) value.dispose()
    }
    material.dispose()
}

/** Frees the geometry, materials and textures of `object` and everything inside it. */
export function disposeObject(object: Object3D) {
    object.traverse((child) => {
        if (!(child instanceof Mesh)) return
        child.geometry?.dispose()
        const materials: Material[] = Array.isArray(child.material) ? child.material : [child.material]
        materials.forEach(disposeMaterial)
    })
}

/**
 * Sets up a scene, camera and renderer inside `container`, and keeps the canvas sized to it.
 * The loop pauses when the canvas is off-screen and respects reduced motion.
 * Call it once the container is in the page, and call `dispose()` when you are done.
 *
 * React: `useEffect(() => { const three = createThreeScene(ref.current!); ...; three.start(tick); return three.dispose }, [])`
 * Vue: `onMounted(() => { three = createThreeScene(el.value!); three.start(tick) })` and `onBeforeUnmount(() => three.dispose())`
 */
export function createThreeScene(container: HTMLElement, options: ThreeSceneOptions = {}): ThreeScene {
    const { label, camera: cameraOptions = {}, background, maxPixelRatio = 2, animateWithReducedMotion = false } = options

    const scene = new Scene()
    if (background !== undefined) scene.background = new Color(background)

    const { fov = 45, near = 0.1, far = 100, position = [0, 0, 5] } = cameraOptions
    const camera = new PerspectiveCamera(fov, 1, near, far)
    camera.position.set(...position)

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, ...options.renderer })
    renderer.outputColorSpace = SRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio))

    const canvas = renderer.domElement
    canvas.style.display = 'block' // no gap under an inline canvas
    if (label) {
        canvas.setAttribute('role', 'img')
        canvas.setAttribute('aria-label', label)
    } else {
        canvas.setAttribute('aria-hidden', 'true')
    }
    container.appendChild(canvas)

    const render = () => renderer.render(scene, camera)

    // Loop state
    let onFrame: ((frame: ThreeFrame) => void) | undefined
    let wanted = false // start() called and stop() not since
    let visible = true
    let startTime: number | null = null
    let lastTime: number | null = null // null: no previous frame, so the next one has no delta
    const motionQuery = window.matchMedia?.(reducedMotionQuery)
    const reducedMotion = () => !animateWithReducedMotion && !!motionQuery?.matches

    const tick = (now: number) => {
        startTime ??= now
        const time = (now - startTime) / 1000
        const delta = lastTime === null ? 0 : Math.min(time - lastTime, 0.1) // capped, so a slow frame doesn't jump
        lastTime = time
        onFrame?.({ time, delta })
        render()
    }

    // Runs the loop only when it is wanted, on screen and allowed to move
    const sync = () => {
        const run = wanted && visible && !reducedMotion()
        renderer.setAnimationLoop(run ? tick : null)
        if (!run) {
            lastTime = null
            render()
        }
    }

    const resize = () => {
        const width = container.clientWidth
        const height = container.clientHeight
        if (!width || !height) return
        renderer.setSize(width, height, false)
        canvas.style.width = '100%'
        canvas.style.height = '100%'
        camera.aspect = width / height
        camera.updateProjectionMatrix()
        render()
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(container)
    resize()

    const intersectionObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
    })
    intersectionObserver.observe(container)

    motionQuery?.addEventListener('change', sync)

    return {
        scene,
        camera,
        renderer,
        canvas,
        start(callback) {
            onFrame = callback
            wanted = true
            sync()
        },
        stop() {
            wanted = false
            sync()
        },
        render,
        dispose() {
            wanted = false
            renderer.setAnimationLoop(null)
            resizeObserver.disconnect()
            intersectionObserver.disconnect()
            motionQuery?.removeEventListener('change', sync)
            disposeObject(scene)
            renderer.dispose()
            canvas.remove()
        },
    }
}
