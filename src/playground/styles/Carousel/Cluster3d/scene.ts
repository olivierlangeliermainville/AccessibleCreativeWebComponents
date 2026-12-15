// The 3D cluster scene: fruit models, instanced, floating in space and pulled into a ball at the centre, with Rapier physics.
// Framework-neutral: the React demo mounts it, a Vue one could too.

import { BufferAttribute, BufferGeometry, Color, DirectionalLight, Euler, Group, HemisphereLight, LineBasicMaterial, LineSegments, Material, Quaternion, Vector3 } from 'three'
import type RAPIER_NS from '@dimforge/rapier3d-compat'
import {
    type ToonOptions,
    createCollisionMesh,
    createToonStyle,
    createInstances,
    createThreeScene,
    loadModel,
    type CollisionMesh,
    type Instances,
    type LoadedModel,
} from '../../../../components/Helpers/three'
import { spring } from '../../../../components/Helpers/easings'
import { fruits } from './fruits'


type Rapier = typeof RAPIER_NS

export type ClusterSettings = {
    countPerFruit: number // copies of each fruit; changing it scatters a new batch
    colliderTriangles: number // most triangles in a round fruit's collision mesh; changing it rebuilds the shapes
    pull: number // how hard fruit is drawn to the centre: m/s² per unit of distance
    damping: number // slows the fruit down, so the cluster settles instead of wobbling forever
    wander: number // how hard each fruit is pushed around on its own, in m/s²
    wanderSpeed: number // how quickly that push changes direction: about how many turns a second
    swirl: number // a sideways push around the vertical axis, so the whole ball churns, in m/s²
    pulseEvery: number // seconds between pulses that scramble the ball; 0 turns them off
    pulseStrength: number // how fast a pulse throws the fruit out, in m/s
    speed: number // 1 is real time
    bounciness: number // 0..1
    friction: number // 0..1
    showColliders: boolean // draws every collider's outline over the fruit
    paused: boolean
}

export const defaultClusterSettings: ClusterSettings = {
    countPerFruit: 16,
    colliderTriangles: 150,
    pull: 7.6,
    damping: 1.5,
    wander: 3.5,
    wanderSpeed: 0.1,
    swirl: 1.8,
    pulseEvery: 2,
    pulseStrength: 0.5,
    speed: 0.7,
    bounciness: 0.25,
    friction: 0.7,
    showColliders: false,
    paused: false,
}

export type ClusterStats = {
    fps: number // 0 while the loop isn't running (off-screen, reduced motion)
    bodies: number
    awake: number // bodies still moving; the rest sleep and cost almost nothing
    drawCalls: number
    renderedTriangles: number
    modelTriangles: number // of the loaded models, summed over the fruit types
    colliderTriangles: number // of the collision meshes, summed over the fruit types
    simplifyMs: number // time the last collision meshes took to build
    rebuilding: boolean // the collision meshes are being rebuilt
}

export type ClusterScene = {
    /** Resolves once the models are in and falling; rejects if loading fails. */
    ready: Promise<void>
    /** Changes settings. Count and collider detail scatter a new batch; the rest apply at once. */
    update: (changes: Partial<ClusterSettings>) => void
    /** Scatters a fresh batch of fruit around the centre, to be pulled in again. */
    respawn: () => void
    /** Scrambles the ball now: the same as a timed pulse. */
    pulse: () => void
    /**
     * Picks up a copy of fruit `index` (in the `fruits` list) and holds it in front of the camera,
     * spinning. The one held before goes back to the cluster. null puts it back without taking another.
     */
    focus: (index: number | null) => void
    stats: () => ClusterStats
    dispose: () => void
}

// The flat cartoon "game" look of the fruit (toon shader). Its light comes from the sun's direction.
const toonLook: ToonOptions = {
    bands: 3, // steps of light
    shadow: 0.45, // brightness of the darkest band
    outline: 0.3, // ink line width, 0..1; 0 turns it off
    outlineColor: 0x1a1022,
    posterize: 5, // colour steps per channel; 0 keeps the texture as is
    saturation: 1.3,
    shine: 0.6, // hard white highlight
    rim: 0.25, // light edge on the lit side
    lightDirection: [3, 6, 4],
    dimColor: 0x2b2563, // the cool indigo the unselected fruit drains toward
    halftone: 6, // comic dot size on the unselected fruit, in pixels
}

// After a pulse the pull is let go, then comes back over this long, on a spring: it overshoots,
// squeezing the ball a little tighter before it relaxes, so the cluster looks like it breathes
const pulseRecovery = 8 // seconds
const pullReturn = spring({ bounce: 0.35 })

// The fruit being looked at: flies up to here, grows a little and spins on itself.
// The camera is at z = 12 looking at the centre, so this is about halfway, a touch above the middle.
const holdPoint = new Vector3(0, 0.5, 6.5)
const holdScale = 1.4
const holdTilt = 0.3 // radians it leans toward the camera while it spins, so its top shows
const spinSpeed = 0.8 // radians per second
const pickDuration = 1.4 // seconds to fly up to the hold point
const pickEase = spring({ bounce: 0.2 })
const scaleReturn = 0.04 // share of the way back to normal size each step, once released
// While a fruit is held, the rest of the cluster goes into the toon shader's cartoon shadow (drained
// colours, flat tones, halftone dots), so the eye goes to the one being looked at
const dimLevel = 0.15 // how lit the others stay: 1 is not in shadow at all, 0 is all the way
const dimSpeed = 0.05 // share of the way to its new brightness each step

// Fruit starts scattered on a shell this far from the centre, in scene units
const spawnRadius = { min: 4, max: 7 }
// Beyond this distance the pull stops growing, so far-off fruit doesn't come in like a bullet
const maxPullDistance = 3
const step = 1 / 60 // fixed physics step, in seconds
const maxStepsPerFrame = 4 // so a slow frame doesn't snowball
const settleSteps = 900 // steps to run at once when the loop can't animate the pull

// Rapier's WASM is loaded once, on first use, in its own chunk
let rapier: Promise<Rapier> | undefined
function loadRapier() {
    rapier ??= import('@dimforge/rapier3d-compat').then(async ({ default: RAPIER }) => {
        await RAPIER.init()
        return RAPIER
    })
    return rapier
}

const random = (min: number, max: number) => min + Math.random() * (max - min)
const reducedMotion = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function createClusterScene(container: HTMLElement, initial: Partial<ClusterSettings> = {}): ClusterScene {
    const settings: ClusterSettings = { ...defaultClusterSettings, ...initial }

    const three = createThreeScene(container, {
        camera: { fov: 35, position: [0, 0, 12] },
    })

    three.scene.add(new HemisphereLight(0xffffff, 0x444466, 1.6))
    const sun = new DirectionalLight(0xffffff, 2.2)
    sun.position.set(3, 6, 4)
    three.scene.add(sun)

    // The game look, on every copy. The models' own materials stay on the source models.
    const toon = createToonStyle(toonLook)
    const styleInstances = (instances: Instances) => {
        for (const mesh of instances.meshes) {
            const own = mesh.material as Material | Material[]
            mesh.material = Array.isArray(own) ? own.map(toon.materialFor) : toon.materialFor(own)
        }
    }

    const abort = new AbortController()
    let RAPIER: Rapier | undefined
    let world: RAPIER_NS.World | undefined
    let models: LoadedModel[] = []
    let shapes: CollisionMesh[] = []
    let colliders: RAPIER_NS.ColliderDesc[] = []
    let groups: { instances: Instances; bodies: RAPIER_NS.RigidBody[]; wanders: Wander[] }[] = []
    let time = 0 // simulated seconds, for the wander and the pulses
    let lastPulse = -Infinity
    let simplifyMs = 0

    // The fruit picked up by the carousel: which copy, and where it was when it left the cluster
    type Held = { body: RAPIER_NS.RigidBody; from: Vector3; fromRotation: Quaternion; started: number }
    let held: Held | null = null
    let focusIndex: number | null = null
    const scales = new Map<RAPIER_NS.RigidBody, number>() // drawn size of fruit that isn't 1: the held one and those shrinking back
    const brightness = new Map<RAPIER_NS.RigidBody, number>() // of fruit that isn't fully bright: dimmed, or brightening back
    const tint = new Color()
    let rebuild = 0 // counts shape rebuilds, so only the latest one is applied
    let rebuilding = false

    // Frames per second, counted over half-second windows
    let fps = 0
    let frames = 0
    let windowStart = performance.now()
    let lastFrame = 0

    // Copies each body's pose onto its instance
    const syncInstances = () => {
        for (const { instances, bodies } of groups) {
            bodies.forEach((body, i) => {
                const p = body.translation()
                const q = body.rotation()
                instances.set(i, (_, t) => {
                    t.position.set(p.x, p.y, p.z)
                    t.quaternion.set(q.x, q.y, q.z, q.w)
                    t.scale.setScalar(scales.get(body) ?? 1)
                })
                const level = brightness.get(body) ?? 1
                instances.setColor(i, tint.setScalar(level)) // read by the toon shader as a tint
            })
            instances.update()
        }
    }

    // Collider outlines, redrawn from Rapier's own debug lines
    const debugLines = new LineSegments(new BufferGeometry(), new LineBasicMaterial({ color: 0x00ff88, depthTest: false }))
    debugLines.renderOrder = 1
    three.scene.add(debugLines)
    const syncDebug = () => {
        debugLines.visible = settings.showColliders
        if (!settings.showColliders || !world) return
        const { vertices } = world.debugRender()
        debugLines.geometry.dispose() // frees last frame's GPU buffer
        debugLines.geometry = new BufferGeometry().setAttribute('position', new BufferAttribute(vertices.slice(), 3))
    }

    const redraw = () => {
        syncInstances()
        syncDebug()
        three.render()
    }

    // The forces, as an impulse per step (Rapier forces would need resetting every step anyway):
    // - pull: toward the centre, like a spring: the further out, the harder (up to a cap)
    // - wander: smooth noise of each fruit's own, so it keeps bobbing around inside the ball
    // - swirl: sideways around the vertical axis, so the ball churns as a whole
    const applyForces = () => {
        const restless = settings.wander > 0 || settings.swirl > 0 // keeps fruit from going to sleep
        const sincePulse = (time - lastPulse) / pulseRecovery
        const pullScale = sincePulse >= 1 ? 1 : pullReturn(sincePulse)
        for (const { bodies, wanders } of groups) {
            bodies.forEach((body, i) => {
                if (!restless && body.isSleeping()) return // resting in the cluster already
                const p = body.translation()
                const distance = Math.hypot(p.x, p.y, p.z)
                const mass = body.mass()

                const pull = distance > 1e-6 ? (pullScale * settings.pull * Math.min(distance, maxPullDistance)) / distance : 0
                const [wx, wy, wz] = wanderAt(wanders[i], time * settings.wanderSpeed)
                const flat = Math.hypot(p.x, p.z)
                const swirl = flat > 1e-6 ? settings.swirl / flat : 0

                const k = mass * step
                body.applyImpulse(
                    {
                        x: (-p.x * pull + wx * settings.wander + p.z * swirl) * k,
                        y: (-p.y * pull + wy * settings.wander) * k,
                        z: (-p.z * pull + wz * settings.wander - p.x * swirl) * k,
                    },
                    restless,
                )
                // A little of the same noise as a twist, so the fruit tumbles rather than slides
                body.applyTorqueImpulse({ x: wy * settings.wander * k * 0.1, y: wz * settings.wander * k * 0.1, z: wx * settings.wander * k * 0.1 }, restless)
            })
        }
    }

    // Throws every fruit outward, each a little off-line so they cross paths and come back in a new order
    const pulse = () => {
        for (const { bodies } of groups) {
            for (const body of bodies) {
                const p = body.translation()
                const [rx, ry, rz] = randomDirection()
                const out = new Vector3(p.x, p.y, p.z).normalize().addScaledVector(new Vector3(rx, ry, rz), 0.8).normalize()
                const kick = settings.pulseStrength * body.mass() * random(0.7, 1.3)
                body.applyImpulse({ x: out.x * kick, y: out.y * kick, z: out.z * kick }, true)
            }
        }
        lastPulse = time
    }

    // Hands the held fruit back to the physics, drifting gently home and still turning a little
    const release = () => {
        if (!held) return
        const { body } = held
        held = null
        body.setBodyType(RAPIER!.RigidBodyType.Dynamic, true)
        applyDamping(body)
        const p = body.translation()
        const home = new Vector3(-p.x, -p.y, -p.z).normalize().multiplyScalar(0.6)
        body.setLinvel(home, true)
        body.setAngvel({ x: 0, y: spinSpeed, z: 0 }, true)
    }

    // Takes a copy of fruit `index` out of the physics: from now on it goes where it's told.
    // A different copy each time, never the one shown last time for that fruit, so it isn't always the same.
    const lastPicked = new Map<number, RAPIER_NS.RigidBody>()
    const pick = (index: number) => {
        const bodies = groups[index]?.bodies
        if (!bodies?.length) return
        const choices = bodies.length > 1 ? bodies.filter((b) => b !== lastPicked.get(index)) : bodies
        const body = choices[Math.floor(Math.random() * choices.length)]
        lastPicked.set(index, body)
        const p = body.translation()
        const q = body.rotation()
        body.setBodyType(RAPIER!.RigidBodyType.KinematicPositionBased, true)
        held = { body, from: new Vector3(p.x, p.y, p.z), fromRotation: new Quaternion(q.x, q.y, q.z, q.w), started: time }
    }

    // Flies the held fruit to the hold point on a spring, turning it upright and into its spin on the way
    const spin = new Quaternion()
    const spinEuler = new Euler()
    const moveHeld = () => {
        if (held) {
            const progress = Math.min((time - held.started) / pickDuration, 1)
            const eased = pickEase(progress)
            const position = new Vector3().lerpVectors(held.from, holdPoint, eased)
            spin.setFromEuler(spinEuler.set(holdTilt, time * spinSpeed, 0))
            const rotation = new Quaternion().slerpQuaternions(held.fromRotation, spin, Math.min(eased, 1))
            held.body.setNextKinematicTranslation(position)
            held.body.setNextKinematicRotation(rotation)
            scales.set(held.body, 1 + (holdScale - 1) * eased)
        }
        // Everything but the held fruit eases toward dim while one is held, and back to bright when none is
        for (const { bodies } of groups) {
            for (const body of bodies) {
                const target = held && body !== held.body ? dimLevel : 1
                const current = brightness.get(body) ?? 1
                const next = current + (target - current) * dimSpeed
                if (Math.abs(next - 1) < 0.002) brightness.delete(body)
                else brightness.set(body, next)
            }
        }
        // Released fruit shrinks back to its normal size
        for (const [body, scale] of scales) {
            if (body === held?.body) continue
            const next = scale + (1 - scale) * scaleReturn
            if (Math.abs(next - 1) < 0.002) scales.delete(body)
            else scales.set(body, next)
        }
    }

    let settling = false
    const physicsStep = () => {
        if (!settling && settings.pulseEvery > 0 && time - lastPulse >= settings.pulseEvery) pulse()
        moveHeld()
        applyForces()
        world!.step()
        time += step
    }

    // Without the loop (reduced motion), changes are played out at once so the still frame shows where things land.
    // No timed pulses in there: they would leave the still frame mid-scramble.
    const settleIfStill = () => {
        if (!world || !reducedMotion()) return
        settling = true
        for (let i = 0; i < settleSteps; i++) physicsStep()
        settling = false
    }

    const applyDamping = (body: RAPIER_NS.RigidBody) => {
        body.setLinearDamping(settings.damping)
        body.setAngularDamping(settings.damping * 0.6)
    }

    // A collision shape per fruit, from its simplified mesh, with the current surface settings
    const buildColliders = () => {
        colliders = fruits.map((fruit, f) => {
            const { vertices, indices } = shapes[f]
            const desc =
                (fruit.collider === 'decomposition'
                    ? RAPIER!.ColliderDesc.convexDecomposition(vertices, indices)
                    : RAPIER!.ColliderDesc.convexHull(vertices)) ?? RAPIER!.ColliderDesc.ball(fruit.size / 2) // if the shape can't be built
            return desc.setDensity(1)
        })
    }

    const buildShapes = async () => {
        const started = performance.now()
        const built = await Promise.all(
            models.map((model, f) => createCollisionMesh(model.object, { maxTriangles: Math.round(settings.colliderTriangles * fruits[f].detail) })),
        )
        simplifyMs = performance.now() - started
        return built
    }

    const clear = () => {
        held = null
        lastPicked.clear()
        brightness.clear()
        scales.clear()
        for (const { instances, bodies } of groups) {
            instances.remove()
            bodies.forEach((body) => world?.removeRigidBody(body))
        }
        groups = []
    }

    // Removes the fruit there is and scatters a new batch around the centre, drifting in a slow swirl
    const spawn = () => {
        if (!world || !RAPIER) return
        clear()
        lastPulse = time - pulseRecovery // the next pulse comes one interval after this batch, at full pull
        const count = settings.countPerFruit
        // The shell grows with the count, so the fruit doesn't start inside each other
        const grow = Math.cbrt((fruits.length * count) / 20)
        groups = fruits.map((_, f) => {
            const instances = createInstances(three.scene, models[f].object, count)
            styleInstances(instances)
            const bodies = Array.from({ length: count }, () => {
                const [x, y, z] = randomDirection()
                const radius = random(spawnRadius.min, spawnRadius.max) * Math.max(1, grow)
                const swirl = random(0.5, 1.5) // sideways speed, around the view axis
                const desc = RAPIER!.RigidBodyDesc.dynamic()
                    .setTranslation(x * radius, y * radius, z * radius)
                    .setRotation(randomQuaternion())
                    .setLinvel(-y * swirl, x * swirl, 0)
                    .setAngvel({ x: random(-1, 1), y: random(-1, 1), z: random(-1, 1) })
                const body = world!.createRigidBody(desc)
                applyDamping(body)
                world!.createCollider(colliders[f].setFriction(settings.friction).setRestitution(settings.bounciness), body)
                return body
            })
            return { instances, bodies, wanders: bodies.map(createWander) }
        })
        if (focusIndex !== null) pick(focusIndex) // a fresh copy of the fruit being looked at flies in
        settleIfStill()
        redraw()
    }

    // Surface settings on every fruit collider, and a nudge so sleeping fruit notices
    const applySurface = () => {
        for (const { bodies } of groups) {
            for (const body of bodies) {
                for (let c = 0; c < body.numColliders(); c++) {
                    body.collider(c).setFriction(settings.friction)
                    body.collider(c).setRestitution(settings.bounciness)
                }
                body.wakeUp()
            }
        }
    }

    const ready = (async () => {
        const [rapierModule, ...loaded] = await Promise.all([
            loadRapier(),
            // Loaded into a holder that never joins the scene: they are only the source for the instances
            ...fruits.map((fruit) => loadModel(new Group(), fruit.url, { fit: fruit.size, signal: abort.signal })),
        ])
        // Disposed while the last ones were arriving: nothing else will free them
        if (abort.signal.aborted) {
            loaded.forEach((model) => model.remove())
            abort.signal.throwIfAborted()
        }
        RAPIER = rapierModule
        models = loaded

        // Light stand-ins for the dense models, built once per fruit and shared by all its copies
        shapes = await buildShapes()
        abort.signal.throwIfAborted()

        // No gravity and no walls: the only force is the pull to the centre
        world = new RAPIER.World({ x: 0, y: 0, z: 0 })
        world.timestep = step

        buildColliders()
        spawn()

        let pending = 0
        three.start(({ delta }) => {
            const now = performance.now()
            lastFrame = now
            frames++
            if (now - windowStart >= 500) {
                fps = (frames * 1000) / (now - windowStart)
                frames = 0
                windowStart = now
            }

            if (!world || settings.paused) return
            pending = Math.min(pending + delta * settings.speed, step * maxStepsPerFrame)
            while (pending >= step) {
                physicsStep()
                pending -= step
            }
            syncInstances()
            syncDebug()
        })
    })()
    // A dispose() during loading rejects with AbortError; the caller decides whether to show it
    ready.catch(() => {})

    const rebuildShapes = async () => {
        const id = ++rebuild
        rebuilding = true
        try {
            const built = await buildShapes()
            if (id !== rebuild || abort.signal.aborted) return // a newer rebuild, or gone
            shapes = built
            buildColliders()
            spawn()
        } finally {
            if (id === rebuild) rebuilding = false
        }
    }

    return {
        ready,
        update(changes) {
            const before = { ...settings }
            Object.assign(settings, changes)
            if (!world) return // still loading: used once it's in

            const forces: (keyof ClusterSettings)[] = ['pull', 'damping', 'wander', 'wanderSpeed', 'swirl']
            if (forces.some((key) => settings[key] !== before[key])) {
                groups.forEach(({ bodies }) =>
                    bodies.forEach((body) => {
                        applyDamping(body)
                        body.wakeUp()
                    }),
                )
            }
            if (settings.friction !== before.friction || settings.bounciness !== before.bounciness) applySurface()

            if (settings.colliderTriangles !== before.colliderTriangles) {
                rebuildShapes().catch((error: unknown) => console.error(error))
            } else if (settings.countPerFruit !== before.countPerFruit) {
                spawn()
            } else {
                settleIfStill()
                redraw()
            }
        },
        respawn: spawn,
        pulse() {
            if (!world) return
            pulse()
            settleIfStill()
            redraw()
        },
        focus(index) {
            focusIndex = index
            if (!world) return // still loading: picked once the fruit is in
            if (held && groups[index ?? -1]?.bodies.includes(held.body)) return // already holding one of those
            release()
            if (index !== null) pick(index)
            settleIfStill()
            redraw()
        },
        stats() {
            const sum = (count: (f: number) => number) => fruits.reduce((total, _, f) => total + count(f), 0)
            return {
                fps: performance.now() - lastFrame < 500 ? Math.round(fps) : 0,
                bodies: groups.reduce((total, { bodies }) => total + bodies.length, 0),
                awake: groups.reduce((total, { bodies }) => total + bodies.filter((body) => !body.isSleeping()).length, 0),
                drawCalls: three.renderer.info.render.calls,
                renderedTriangles: three.renderer.info.render.triangles,
                modelTriangles: sum((f) => shapes[f]?.sourceTriangleCount ?? 0),
                colliderTriangles: sum((f) => shapes[f]?.triangleCount ?? 0),
                simplifyMs: Math.round(simplifyMs),
                rebuilding,
            }
        },
        dispose() {
            abort.abort()
            toon.dispose()
            clear()
            three.dispose() // frees the instances' geometry and materials too: they share the models'
            models.forEach((model) => model.remove())
            world?.free()
            world = undefined
        },
    }
}

// One fruit's wander: per axis, two sine waves at its own frequencies and phases.
// Summed, they make a smooth push that never quite repeats, and no two fruit move alike.
type Wander = { frequency: number[]; phase: number[] }

function createWander(): Wander {
    return {
        frequency: Array.from({ length: 6 }, () => random(0.6, 1.4) * 2 * Math.PI),
        phase: Array.from({ length: 6 }, () => random(0, 2 * Math.PI)),
    }
}

// The wander's push at time `t`, each axis in about -1..1
function wanderAt({ frequency: f, phase: p }: Wander, t: number): [number, number, number] {
    const axis = (a: number) => (Math.sin(t * f[a] + p[a]) + 0.5 * Math.sin(t * f[a + 3] * 2.3 + p[a + 3])) / 1.5
    return [axis(0), axis(1), axis(2)]
}

// A random point on the unit sphere, evenly spread
function randomDirection(): [number, number, number] {
    const z = random(-1, 1)
    const angle = random(0, 2 * Math.PI)
    const r = Math.sqrt(1 - z * z)
    return [r * Math.cos(angle), r * Math.sin(angle), z]
}

// A uniformly random rotation
function randomQuaternion() {
    const [u, v, w] = [Math.random(), Math.random(), Math.random()]
    const a = Math.sqrt(1 - u)
    const b = Math.sqrt(u)
    return {
        x: a * Math.sin(2 * Math.PI * v),
        y: a * Math.cos(2 * Math.PI * v),
        z: b * Math.sin(2 * Math.PI * w),
        w: b * Math.cos(2 * Math.PI * w),
    }
}
