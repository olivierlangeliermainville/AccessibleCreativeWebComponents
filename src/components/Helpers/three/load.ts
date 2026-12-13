// 3D file loading into a scene. Framework-neutral, shared by the React and Vue builds.

import {
    Box3,
    Group,
    Mesh,
    MeshStandardMaterial,
    Vector3,
    type AnimationClip,
    type BufferGeometry,
    type Object3D,
} from 'three'
import { disposeObject } from './three'

export type ModelFormat = 'gltf' | 'glb' | 'obj' | 'fbx' | 'stl'

export type LoadModelOptions = {
    // The file type. Read from the URL's extension when left out; needed for blob: and data: URLs.
    format?: ModelFormat
    // Scale the model so its largest side is this many units. Leave out to keep its own size.
    fit?: number
    // Move the model so the middle of its bounding box sits at the wrapper's origin (default true)
    center?: boolean
    position?: [x: number, y: number, z: number]
    rotation?: [x: number, y: number, z: number] // radians
    scale?: number
    shadows?: boolean // every mesh casts and receives shadows (default false)
    // Folder holding the Draco decoder, e.g. 'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'.
    // Only needed for Draco-compressed glTF files.
    dracoDecoderPath?: string
    onProgress?: (fraction: number) => void // 0..1, only when the server sends a size
    // Abort to drop the model if it arrives after you no longer want it (e.g. the component unmounted)
    signal?: AbortSignal
}

export type LoadedModel = {
    // What was added to the parent: a wrapper Group that takes position, rotation and scale.
    object: Group
    // The file's own content, inside `object`, fitted and centred
    model: Object3D
    // Animation clips from the file (glTF and FBX). Play them with an AnimationMixer on `model`.
    animations: AnimationClip[]
    /** Takes the model out of the scene and frees its GPU memory. */
    remove: () => void
}

const formats: ModelFormat[] = ['gltf', 'glb', 'obj', 'fbx', 'stl']

function formatOf(url: string): ModelFormat {
    const path = new URL(url, window.location.href).pathname
    const extension = path.slice(path.lastIndexOf('.') + 1).toLowerCase()
    if ((formats as string[]).includes(extension)) return extension as ModelFormat
    throw new Error(`Can't tell the 3D format of "${url}". Pass format: one of ${formats.join(', ')}.`)
}

type Loaded = { model: Object3D; animations: AnimationClip[] }

// Each loader is imported only when a file of its type is loaded, so unused ones stay out of the bundle
async function loadFile(url: string, format: ModelFormat, options: LoadModelOptions, onProgress: (event: ProgressEvent) => void): Promise<Loaded> {
    switch (format) {
        case 'gltf':
        case 'glb': {
            const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js')
            const loader = new GLTFLoader()
            if (options.dracoDecoderPath) {
                const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js')
                loader.setDRACOLoader(new DRACOLoader().setDecoderPath(options.dracoDecoderPath))
            }
            const gltf = await loader.loadAsync(url, onProgress)
            return { model: gltf.scene, animations: gltf.animations }
        }
        case 'obj': {
            const { OBJLoader } = await import('three/addons/loaders/OBJLoader.js')
            return { model: await new OBJLoader().loadAsync(url, onProgress), animations: [] }
        }
        case 'fbx': {
            const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js')
            const model = await new FBXLoader().loadAsync(url, onProgress)
            return { model, animations: model.animations }
        }
        case 'stl': {
            // STL is bare geometry, with no material of its own
            const { STLLoader } = await import('three/addons/loaders/STLLoader.js')
            const geometry: BufferGeometry = await new STLLoader().loadAsync(url, onProgress)
            return { model: new Mesh(geometry, new MeshStandardMaterial()), animations: [] }
        }
    }
}

/**
 * Loads a 3D file (glTF/GLB, OBJ, FBX or STL) and adds it to `parent`, usually a scene
 * from `createThreeScene`. Rejects if the file can't be loaded, or with an AbortError if
 * `signal` was aborted first; in both cases nothing is added.
 *
 * `const { object, remove } = await loadModel(three.scene, '/models/chair.glb', { fit: 2 })`
 */
export async function loadModel(parent: Object3D, url: string, options: LoadModelOptions = {}): Promise<LoadedModel> {
    const { fit, center = true, position, rotation, scale, shadows = false, onProgress, signal } = options
    signal?.throwIfAborted()

    const format = options.format ?? formatOf(url)
    const { model, animations } = await loadFile(url, format, options, (event) => {
        if (event.lengthComputable && event.total) onProgress?.(event.loaded / event.total)
    })

    // Loaders can't be cancelled, so a model that arrives too late is freed instead of added
    if (signal?.aborted) {
        disposeObject(model)
        signal.throwIfAborted()
    }

    if (shadows) {
        model.traverse((child) => {
            if (child instanceof Mesh) child.castShadow = child.receiveShadow = true
        })
    }

    // Fit and centre the model inside a wrapper, so the wrapper's own transform stays simple
    const box = new Box3().setFromObject(model)
    if (!box.isEmpty()) {
        const size = box.getSize(new Vector3())
        const largest = Math.max(size.x, size.y, size.z)
        if (fit !== undefined && largest > 0) model.scale.multiplyScalar(fit / largest)
        if (center) {
            box.setFromObject(model)
            model.position.sub(box.getCenter(new Vector3()))
        }
    }

    const object = new Group()
    object.name = url
    object.add(model)
    if (position) object.position.set(...position)
    if (rotation) object.rotation.set(...rotation)
    if (scale !== undefined) object.scale.setScalar(scale)
    parent.add(object)
    onProgress?.(1)

    return {
        object,
        model,
        animations,
        remove() {
            object.removeFromParent()
            disposeObject(object)
        },
    }
}
