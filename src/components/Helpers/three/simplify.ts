// Collision meshes: a light stand-in for a detailed model, for physics engines.
// Framework-neutral, shared by the React and Vue builds.

import { BufferAttribute, BufferGeometry, Matrix4, Mesh, Vector3, type Object3D } from 'three'
import { MeshoptSimplifier } from 'meshoptimizer'

export type CollisionMeshOptions = {
    // Never more triangles than this (default 500)
    maxTriangles?: number
    // How far the simplified shape may drift from the model, as a fraction of the model's size (default 0.01 = 1%).
    // Triangles are removed until going further would drift more than this, so a simple shape ends up
    // with fewer than maxTriangles. If that still leaves too many, maxTriangles wins and the drift grows.
    maxError?: number
    // Vertices closer than this, as a fraction of the model's size, are merged first (default 0.0001).
    // 0 merges only vertices at exactly the same place.
    // Models split vertices along texture seams; merging them lets the simplifier see one closed surface.
    weld?: number
    // Drops small detached pieces (stems, leaves floating off the surface) smaller than maxError (default true)
    prune?: boolean
}

export type CollisionMesh = {
    // x, y, z per vertex, in the space of the object passed in
    vertices: Float32Array
    // Three vertex indices per triangle
    indices: Uint32Array
    triangleCount: number
    // How many triangles the model had, after welding
    sourceTriangleCount: number
    // How far the shape drifted, as a fraction of the model's size, and in scene units
    error: number
    errorDistance: number
    // The result as a geometry, e.g. to draw it in wireframe while tuning. Each call makes a new one.
    toGeometry: () => BufferGeometry
}

type Soup = { positions: Float32Array; indices: Uint32Array }

// Every mesh in `source`, merged into one list of positions and triangles in the source's own space
function collect(source: Object3D | BufferGeometry): Soup {
    const parts: { geometry: BufferGeometry; matrix: Matrix4 }[] = []
    if (source instanceof BufferGeometry) {
        parts.push({ geometry: source, matrix: new Matrix4() })
    } else {
        source.updateWorldMatrix(true, true)
        const rootInverse = source.matrixWorld.clone().invert()
        source.traverse((child) => {
            if (child instanceof Mesh) parts.push({ geometry: child.geometry, matrix: rootInverse.clone().multiply(child.matrixWorld) })
        })
    }

    let vertexCount = 0
    let indexCount = 0
    for (const { geometry } of parts) {
        vertexCount += geometry.attributes.position.count
        indexCount += geometry.index?.count ?? geometry.attributes.position.count
    }

    const positions = new Float32Array(vertexCount * 3)
    const indices = new Uint32Array(indexCount)
    const vertex = new Vector3()
    let v = 0
    let i = 0
    for (const { geometry, matrix } of parts) {
        const position = geometry.attributes.position
        const base = v
        for (let p = 0; p < position.count; p++) {
            vertex.fromBufferAttribute(position, p).applyMatrix4(matrix)
            positions[v * 3] = vertex.x
            positions[v * 3 + 1] = vertex.y
            positions[v * 3 + 2] = vertex.z
            v++
        }
        if (geometry.index) {
            for (let p = 0; p < geometry.index.count; p++) indices[i++] = base + geometry.index.getX(p)
        } else {
            for (let p = 0; p < position.count; p++) indices[i++] = base + p
        }
    }
    // A non-indexed geometry whose vertex count isn't a multiple of 3 has a stray end: drop it
    return { positions, indices: indices.subarray(0, indices.length - (indices.length % 3)) }
}

// The length of the bounding box's diagonal
function sizeOf(positions: Float32Array) {
    const min = [Infinity, Infinity, Infinity]
    const max = [-Infinity, -Infinity, -Infinity]
    for (let p = 0; p < positions.length; p += 3) {
        for (let axis = 0; axis < 3; axis++) {
            min[axis] = Math.min(min[axis], positions[p + axis])
            max[axis] = Math.max(max[axis], positions[p + axis])
        }
    }
    return Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) || 0
}

// Merges vertices within `tolerance` of each other, and drops triangles that collapse as a result
function weld({ positions, indices }: Soup, tolerance: number): Soup {
    const scale = tolerance > 0 ? 1 / tolerance : 0
    const key = (p: number) =>
        scale
            ? `${Math.round(positions[p] * scale)},${Math.round(positions[p + 1] * scale)},${Math.round(positions[p + 2] * scale)}`
            : `${positions[p]},${positions[p + 1]},${positions[p + 2]}`

    const seen = new Map<string, number>()
    const remap = new Uint32Array(positions.length / 3)
    const welded: number[] = []
    for (let v = 0; v < remap.length; v++) {
        const k = key(v * 3)
        let target = seen.get(k)
        if (target === undefined) {
            target = welded.length / 3
            seen.set(k, target)
            welded.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2])
        }
        remap[v] = target
    }

    const kept: number[] = []
    for (let t = 0; t < indices.length; t += 3) {
        const a = remap[indices[t]]
        const b = remap[indices[t + 1]]
        const c = remap[indices[t + 2]]
        if (a !== b && b !== c && a !== c) kept.push(a, b, c)
    }
    return { positions: new Float32Array(welded), indices: new Uint32Array(kept) }
}

// Keeps only the vertices the triangles use. Changes `indices` in place.
function compact(positions: Float32Array, indices: Uint32Array): Float32Array {
    const [remap, unique] = MeshoptSimplifier.compactMesh(indices)
    const vertices = new Float32Array(unique * 3)
    for (let v = 0; v < remap.length; v++) {
        const target = remap[v]
        if (target === 0xffffffff) continue // unused
        vertices[target * 3] = positions[v * 3]
        vertices[target * 3 + 1] = positions[v * 3 + 1]
        vertices[target * 3 + 2] = positions[v * 3 + 2]
    }
    return vertices
}

/**
 * Makes a simplified copy of a model's surface, for collisions: a few hundred triangles
 * instead of a few hundred thousand. Textures, normals and UVs are left out.
 * The result is in the space of `source`, so it lines up with copies made from the same object.
 *
 * ```ts
 * const shape = await createCollisionMesh(model.object, { maxTriangles: 300 })
 * RAPIER.ColliderDesc.convexHull(shape.vertices)                     // convex things: fast
 * RAPIER.ColliderDesc.convexDecomposition(shape.vertices, shape.indices) // hollow or bent things
 * RAPIER.ColliderDesc.trimesh(shape.vertices, shape.indices)          // things that don't move
 * ```
 */
export async function createCollisionMesh(source: Object3D | BufferGeometry, options: CollisionMeshOptions = {}): Promise<CollisionMesh> {
    const { maxTriangles = 500, maxError = 0.01, weld: weldTolerance = 0.0001, prune = true } = options
    await MeshoptSimplifier.ready

    const raw = collect(source)
    const size = sizeOf(raw.positions)
    const { positions, indices } = weld(raw, weldTolerance * size)
    const sourceTriangleCount = indices.length / 3
    const target = Math.max(0, Math.floor(maxTriangles)) * 3

    let result = indices
    let error = 0
    if (indices.length > 0) {
        // As far as the allowed drift goes, keeping the surface's shape and holes intact
        ;[result, error] = MeshoptSimplifier.simplify(indices, positions, 3, 0, maxError, prune ? ['Prune'] : [])
        // Still too many: reach maxTriangles whatever the drift
        if (result.length > target) [result, error] = MeshoptSimplifier.simplify(indices, positions, 3, target, 1, prune ? ['Prune'] : [])
        // Some shapes can't get there without tearing: the sloppy pass can, by merging nearby vertices
        if (result.length > target) [result, error] = MeshoptSimplifier.simplifySloppy(indices, positions, 3, null, target, 1)
    }

    const vertices = compact(positions, result)
    return {
        vertices,
        indices: result,
        triangleCount: result.length / 3,
        sourceTriangleCount,
        error,
        errorDistance: error * MeshoptSimplifier.getScale(positions, 3),
        toGeometry() {
            const geometry = new BufferGeometry()
            geometry.setAttribute('position', new BufferAttribute(vertices.slice(), 3))
            geometry.setIndex(new BufferAttribute(result.slice(), 1))
            geometry.computeVertexNormals()
            return geometry
        },
    }
}
