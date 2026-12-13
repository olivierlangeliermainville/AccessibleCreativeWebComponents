import { vi } from 'vitest'
import { BoxGeometry, Color, Group, Matrix4, Mesh, MeshBasicMaterial, Scene, Vector3 } from 'three'
import { createInstances } from './instances'

const positionOf = (mesh: { getMatrixAt: (i: number, m: Matrix4) => Matrix4 }, index: number) =>
    new Vector3().setFromMatrixPosition(mesh.getMatrixAt(index, new Matrix4()))

const simple = () => ({ geometry: new BoxGeometry(), material: new MeshBasicMaterial() })

describe('createInstances', () => {
    it('adds one instanced mesh with `count` copies, placed by `place`', () => {
        const scene = new Scene()
        const boxes = createInstances(scene, simple(), 3, { place: (i, t) => t.position.set(i * 2, 0, 0) })

        expect(scene.children).toEqual([boxes.object])
        expect(boxes.meshes).toHaveLength(1)
        expect(boxes.meshes[0].count).toBe(3)
        expect(positionOf(boxes.meshes[0], 2).x).toBe(4)
    })

    it('makes one instanced mesh per mesh in an object, keeping each part where it sat', () => {
        const model = new Group()
        const trunk = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
        const leaves = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
        leaves.position.y = 3
        model.add(trunk, leaves)

        const trees = createInstances(new Scene(), model, 2, { place: (i, t) => t.position.set(i * 10, 0, 0) })

        expect(trees.meshes.map((m) => m.geometry)).toEqual([trunk.geometry, leaves.geometry])
        expect(positionOf(trees.meshes[1], 1)).toEqual(new Vector3(10, 3, 0)) // leaves stay 3 above the trunk
    })

    it('set() edits a copy from where it is now, and update() flags the GPU data', () => {
        const boxes = createInstances(new Scene(), simple(), 2, { place: (_, t) => t.position.set(1, 0, 0) })
        const mesh = boxes.meshes[0]
        const version = mesh.instanceMatrix.version

        boxes.set(1, (_, t) => (t.position.x += 5))
        boxes.update()

        expect(positionOf(mesh, 1).x).toBe(6)
        expect(positionOf(mesh, 0).x).toBe(1)
        expect(mesh.instanceMatrix.version).toBeGreaterThan(version)
    })

    it('setAll() edits every copy and updates', () => {
        const boxes = createInstances(new Scene(), simple(), 3)
        const update = vi.spyOn(boxes.meshes[0], 'computeBoundingSphere')
        boxes.setAll((i, t) => t.position.set(0, i, 0))
        expect([0, 1, 2].map((i) => positionOf(boxes.meshes[0], i).y)).toEqual([0, 1, 2])
        expect(update).toHaveBeenCalled()
    })

    it('colours each copy', () => {
        const boxes = createInstances(new Scene(), simple(), 2, { color: (i) => (i ? 'red' : 'blue') })
        const mesh = boxes.meshes[0]
        const color = new Color()
        mesh.getColorAt(0, color)
        expect(color.getHexString()).toBe('0000ff')
        boxes.setColor(0, '#00ff00')
        mesh.getColorAt(0, color)
        expect(color.getHexString()).toBe('00ff00')
    })

    it('turns on shadows when asked', () => {
        const [mesh] = createInstances(new Scene(), simple(), 1, { shadows: true }).meshes
        expect(mesh.castShadow && mesh.receiveShadow).toBe(true)
    })

    it('throws for a source with no meshes', () => {
        expect(() => createInstances(new Scene(), new Group(), 5)).toThrow(/no meshes/)
    })

    it('remove() takes the copies out and frees them, but leaves the shared geometry', () => {
        const scene = new Scene()
        const source = simple()
        const boxes = createInstances(scene, source, 4)
        const freed = vi.spyOn(boxes.meshes[0], 'dispose')
        const geometry = vi.spyOn(source.geometry, 'dispose')

        boxes.remove()

        expect(scene.children).toHaveLength(0)
        expect(freed).toHaveBeenCalled()
        expect(geometry).not.toHaveBeenCalled()
    })
})
