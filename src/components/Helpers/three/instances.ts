// Instancing: many copies of one thing, drawn in a single draw call per mesh.
// Framework-neutral, shared by the React and Vue builds.

import {
    Color,
    Group,
    InstancedMesh,
    Matrix4,
    Mesh,
    Object3D,
    type BufferGeometry,
    type ColorRepresentation,
    type Material,
} from 'three'

// What to repeat: a geometry and material, or a whole object (e.g. a model from loadModel)
export type InstanceSource = Object3D | { geometry: BufferGeometry; material: Material | Material[] }

// Edits one copy. `transform` holds its current position, rotation and scale: change them in place.
export type PlaceInstance = (index: number, transform: Object3D) => void

export type InstancesOptions = {
    place?: PlaceInstance // sets where each copy goes when they are created (default: all at the origin)
    color?: (index: number) => ColorRepresentation // a colour per copy, multiplied with the material's own
    shadows?: boolean // copies cast and receive shadows (default false)
}

export type Instances = {
    // What was added to the parent. Move it to move every copy at once.
    object: Group
    // One InstancedMesh per mesh in the source. Raycasting one gives the copy's index as instanceId.
    meshes: InstancedMesh[]
    count: number
    /** Changes one copy: `set(i, (t) => { t.rotation.y += 0.1 })`. Call update() after your changes. */
    set: (index: number, edit: PlaceInstance) => void
    /** Changes every copy, then calls update(). Handy in an onFrame callback. */
    setAll: (edit: PlaceInstance) => void
    setColor: (index: number, color: ColorRepresentation) => void
    /** Sends changed positions and colours to the GPU. Call once after a batch of set() calls. */
    update: () => void
    /**
     * Takes the copies out of the scene and frees their instance data. The geometry and materials
     * belong to the source, so they are left alone: dispose the source when nothing else uses it.
     */
    remove: () => void
}

type Part = { geometry: BufferGeometry; material: Material | Material[]; offset: Matrix4 }

// Each mesh in the source, with where it sits relative to the source's root
function partsOf(source: InstanceSource): Part[] {
    if (!(source instanceof Object3D)) return [{ ...source, offset: new Matrix4() }]

    source.updateWorldMatrix(true, true)
    const rootInverse = source.matrixWorld.clone().invert()
    const parts: Part[] = []
    source.traverse((child) => {
        if (child instanceof Mesh) {
            parts.push({
                geometry: child.geometry,
                material: child.material,
                offset: rootInverse.clone().multiply(child.matrixWorld),
            })
        }
    })
    return parts
}

/**
 * Adds `count` copies of `source` to `parent`, drawn with instancing: thousands of copies
 * cost about as much as one. Skinned (bone-animated) meshes aren't supported.
 *
 * ```ts
 * const trees = createInstances(three.scene, model, 500, {
 *     place: (i, t) => { t.position.set(Math.random() * 20 - 10, 0, Math.random() * 20 - 10) },
 * })
 * three.start(({ delta }) => trees.setAll((i, t) => { t.rotation.y += delta }))
 * ```
 */
export function createInstances(parent: Object3D, source: InstanceSource, count: number, options: InstancesOptions = {}): Instances {
    const { place, color, shadows = false } = options
    const parts = partsOf(source)
    if (parts.length === 0) throw new Error('createInstances: the source has no meshes to repeat.')

    const object = new Group()
    const meshes = parts.map(({ geometry, material }) => {
        const mesh = new InstancedMesh(geometry, material, count)
        mesh.castShadow = mesh.receiveShadow = shadows
        object.add(mesh)
        return mesh
    })

    // One matrix per copy, kept here so a copy's parts always move together
    const transforms = Array.from({ length: count }, () => new Matrix4())
    const scratch = new Matrix4()
    const dummy = new Object3D()
    const tint = new Color()

    const write = (index: number) => {
        parts.forEach((part, p) => meshes[p].setMatrixAt(index, scratch.multiplyMatrices(transforms[index], part.offset)))
    }

    const set = (index: number, edit: PlaceInstance) => {
        transforms[index].decompose(dummy.position, dummy.quaternion, dummy.scale)
        edit(index, dummy)
        dummy.updateMatrix()
        transforms[index].copy(dummy.matrix)
        write(index)
    }

    const setColor = (index: number, value: ColorRepresentation) => {
        tint.set(value)
        meshes.forEach((mesh) => mesh.setColorAt(index, tint))
    }

    const update = () => {
        for (const mesh of meshes) {
            mesh.instanceMatrix.needsUpdate = true
            if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
            // Keeps frustum culling right after copies move
            mesh.computeBoundingSphere()
        }
    }

    for (let i = 0; i < count; i++) {
        if (place) set(i, place)
        else write(i)
        if (color) setColor(i, color(i))
    }
    update()
    parent.add(object)

    return {
        object,
        meshes,
        count,
        set,
        setAll(edit) {
            for (let i = 0; i < count; i++) set(i, edit)
            update()
        },
        setColor,
        update,
        remove() {
            object.removeFromParent()
            meshes.forEach((mesh) => mesh.dispose())
        },
    }
}
