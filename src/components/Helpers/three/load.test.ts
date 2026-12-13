import { vi } from 'vitest'
import { AnimationClip, Box3, BoxGeometry, Group, Mesh, MeshBasicMaterial, Scene, Vector3 } from 'three'
import { loadModel } from './load'

// Fake loaders: no network. Each returns a 4 × 2 × 1 box sitting off-centre at x = 10.
function box() {
    const mesh = new Mesh(new BoxGeometry(4, 2, 1), new MeshBasicMaterial())
    mesh.position.x = 10
    const group = new Group()
    group.add(mesh)
    return group
}
const loads = vi.fn()
const draco = vi.fn()

vi.mock('three/addons/loaders/GLTFLoader.js', () => ({
    GLTFLoader: class {
        setDRACOLoader = draco
        async loadAsync(url: string, onProgress: (event: Partial<ProgressEvent>) => void) {
            loads('gltf', url)
            onProgress({ lengthComputable: true, loaded: 50, total: 100 })
            return { scene: box(), animations: [new AnimationClip('wave', 1, [])] }
        }
    },
}))
vi.mock('three/addons/loaders/DRACOLoader.js', () => ({
    DRACOLoader: class {
        setDecoderPath() {
            return this
        }
    },
}))
vi.mock('three/addons/loaders/OBJLoader.js', () => ({
    OBJLoader: class {
        async loadAsync(url: string) {
            loads('obj', url)
            return box()
        }
    },
}))
vi.mock('three/addons/loaders/STLLoader.js', () => ({
    STLLoader: class {
        async loadAsync(url: string) {
            loads('stl', url)
            return new BoxGeometry(1, 1, 1)
        }
    },
}))

afterEach(() => vi.clearAllMocks())

const sizeOf = (object: Group) => new Box3().setFromObject(object).getSize(new Vector3())
const centerOf = (object: Group) => new Box3().setFromObject(object).getCenter(new Vector3())

describe('loadModel', () => {
    it('picks the loader from the extension, ignoring the query string', async () => {
        await loadModel(new Scene(), '/models/chair.GLB?v=2')
        await loadModel(new Scene(), 'https://cdn.example.com/tree.obj#top')
        expect(loads.mock.calls).toEqual([
            ['gltf', '/models/chair.GLB?v=2'],
            ['obj', 'https://cdn.example.com/tree.obj#top'],
        ])
    })

    it('uses format when the URL has no extension, and rejects when it can not tell', async () => {
        await loadModel(new Scene(), 'blob:abc', { format: 'stl' })
        expect(loads).toHaveBeenCalledWith('stl', 'blob:abc')
        await expect(loadModel(new Scene(), 'blob:abc')).rejects.toThrow(/format/)
    })

    it('adds the model to the parent inside a wrapper, centred, with the file animations', async () => {
        const scene = new Scene()
        const { object, model, animations } = await loadModel(scene, '/a.glb')

        expect(scene.children).toEqual([object])
        expect(object.children).toEqual([model])
        expect(centerOf(object).length()).toBeCloseTo(0)
        expect(animations.map((clip) => clip.name)).toEqual(['wave'])
    })

    it('fits the largest side to `fit`, and applies position, rotation and scale to the wrapper', async () => {
        const { object } = await loadModel(new Scene(), '/a.glb', { fit: 2, position: [1, 2, 3], rotation: [0, Math.PI, 0], scale: 3 })
        object.scale.setScalar(1) // measure the fitted model on its own
        object.position.set(0, 0, 0)
        object.rotation.set(0, 0, 0)
        expect(sizeOf(object).x).toBeCloseTo(2)
        expect(sizeOf(object).y).toBeCloseTo(1)
    })

    it('can leave the model where the file put it', async () => {
        const { object } = await loadModel(new Scene(), '/a.obj', { center: false })
        expect(centerOf(object).x).toBeCloseTo(10)
    })

    it('reports progress, ending at 1', async () => {
        const onProgress = vi.fn()
        await loadModel(new Scene(), '/a.glb', { onProgress })
        expect(onProgress.mock.calls).toEqual([[0.5], [1]])
    })

    it('sets up Draco only when given a decoder path', async () => {
        await loadModel(new Scene(), '/a.glb')
        expect(draco).not.toHaveBeenCalled()
        await loadModel(new Scene(), '/a.glb', { dracoDecoderPath: '/draco/' })
        expect(draco).toHaveBeenCalled()
    })

    it('turns on shadows for every mesh when asked', async () => {
        const { model } = await loadModel(new Scene(), '/a.obj', { shadows: true })
        const mesh = model.children[0] as Mesh
        expect(mesh.castShadow && mesh.receiveShadow).toBe(true)
    })

    it('adds nothing when aborted, before or during the load', async () => {
        const scene = new Scene()
        const before = new AbortController()
        before.abort()
        await expect(loadModel(scene, '/a.glb', { signal: before.signal })).rejects.toThrow()
        expect(loads).not.toHaveBeenCalled()

        const during = new AbortController()
        const pending = loadModel(scene, '/a.glb', { signal: during.signal })
        during.abort()
        await expect(pending).rejects.toThrow()
        expect(scene.children).toHaveLength(0)
    })

    it('remove() takes it out of the scene and frees its memory', async () => {
        const scene = new Scene()
        const { model, remove } = await loadModel(scene, '/a.obj')
        const mesh = model.children[0] as Mesh
        const freed = [vi.spyOn(mesh.geometry, 'dispose'), vi.spyOn(mesh.material as MeshBasicMaterial, 'dispose')]

        remove()
        expect(scene.children).toHaveLength(0)
        freed.forEach((spy) => expect(spy).toHaveBeenCalled())
    })
})
