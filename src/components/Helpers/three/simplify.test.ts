import { BoxGeometry, BufferAttribute, BufferGeometry, Group, Mesh, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three'
import { createCollisionMesh } from './simplify'

const triangles = (geometry: { index: { count: number } | null }) => geometry.index!.count / 3

// Every vertex of the result, as vectors
const pointsOf = (vertices: Float32Array) => Array.from({ length: vertices.length / 3 }, (_, v) => new Vector3().fromArray(vertices, v * 3))

describe('createCollisionMesh', () => {
    it('never returns more than maxTriangles', async () => {
        const sphere = new SphereGeometry(1, 64, 48) // ~6000 triangles
        const shape = await createCollisionMesh(sphere, { maxTriangles: 100 })

        expect(shape.sourceTriangleCount).toBeGreaterThan(5000)
        expect(shape.triangleCount).toBeGreaterThan(0)
        expect(shape.triangleCount).toBeLessThanOrEqual(100)
        expect(shape.indices).toHaveLength(shape.triangleCount * 3)
        expect(Math.max(...shape.indices)).toBe(shape.vertices.length / 3 - 1) // compacted: no unused vertices
    })

    it('stops early when maxError is reached, so a simple shape keeps few triangles', async () => {
        // A box split into many flat triangles: flat faces cost nothing to merge
        const box = new BoxGeometry(1, 1, 1, 10, 10, 10)
        const shape = await createCollisionMesh(box, { maxTriangles: 5000, maxError: 0.001 })

        expect(triangles(box)).toBeGreaterThan(1000)
        expect(shape.triangleCount).toBeLessThanOrEqual(12 * 2) // about a plain box
        for (const point of pointsOf(shape.vertices)) {
            expect(Math.max(Math.abs(point.x), Math.abs(point.y), Math.abs(point.z))).toBeCloseTo(0.5, 3) // still on the box
        }
    })

    it('welds texture seams, so a box made of six separate faces simplifies as one surface', async () => {
        const box = new BoxGeometry(1, 1, 1, 4, 4, 4) // each face has its own vertices along the edges
        const shape = await createCollisionMesh(box, { maxTriangles: 12, maxError: 0.001 })

        expect(box.attributes.position.count).toBeGreaterThan(8)
        expect(shape.vertices.length / 3).toBe(8)
    })

    it('merges vertices closer than `weld`, and only exact duplicates with weld: 0', async () => {
        // Two triangles sharing an edge, but the second one's copy of the edge is off by a hair
        const hair = 1e-6
        const geometry = new BufferGeometry()
        geometry.setAttribute('position', new BufferAttribute(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 1, hair, 0, 1, 1, 0, 0, 1 + hair, 0]), 3))

        const welded = await createCollisionMesh(geometry, { maxTriangles: 2, maxError: 0 })
        const apart = await createCollisionMesh(geometry, { maxTriangles: 2, maxError: 0, weld: 0 })

        expect(welded.vertices.length / 3).toBe(4)
        expect(apart.vertices.length / 3).toBe(6)
    })

    it('reads every mesh of an object, in the object’s own space', async () => {
        const model = new Group()
        model.position.set(100, 0, 0) // the object's own transform is left out
        const part = new Mesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial())
        part.position.set(0, 2, 0) // a part's place inside the object is kept
        model.add(part)

        const shape = await createCollisionMesh(model, { maxTriangles: 12 })
        const ys = pointsOf(shape.vertices).map((p) => p.y)
        const xs = pointsOf(shape.vertices).map((p) => p.x)

        expect(Math.min(...ys)).toBeCloseTo(1.5)
        expect(Math.max(...ys)).toBeCloseTo(2.5)
        expect(Math.max(...xs)).toBeCloseTo(0.5)
    })

    it('toGeometry() gives an indexed geometry matching the result', async () => {
        const shape = await createCollisionMesh(new SphereGeometry(1, 16, 12), { maxTriangles: 50 })
        const geometry = shape.toGeometry()

        expect(triangles(geometry)).toBe(shape.triangleCount)
        expect(geometry.attributes.position.count).toBe(shape.vertices.length / 3)
        expect(geometry.attributes.normal).toBeDefined()
    })

    it('returns an empty mesh for an object with no meshes', async () => {
        const shape = await createCollisionMesh(new Group())
        expect(shape.triangleCount).toBe(0)
        expect(shape.vertices).toHaveLength(0)
    })
})
