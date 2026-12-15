import { useCallback, useEffect, useRef, useState } from 'react'
import { isWebGLAvailable } from '../../../../components/Helpers/three'
import { GuiButton, GuiFolder, GuiPanel, GuiReadouts, GuiSlider, GuiToggle, usePolled } from '../../../gui'
import { FruitCarousel } from './FruitCarousel'
import { createClusterScene, defaultClusterSettings, type ClusterScene, type ClusterSettings, type ClusterStats } from './scene'

type Status = 'loading' | 'ready' | 'error' | 'no-webgl'

const messages: Record<Exclude<Status, 'ready'>, string> = {
    loading: 'Loading the fruit…',
    error: 'The 3D scene could not be loaded.',
    'no-webgl': 'This browser can’t show 3D scenes.',
}

const noStats: ClusterStats = {
    fps: 0,
    bodies: 0,
    awake: 0,
    drawCalls: 0,
    renderedTriangles: 0,
    modelTriangles: 0,
    colliderTriangles: 0,
    simplifyMs: 0,
    rebuilding: false,
}

const number = (value: number) => value.toLocaleString('en')
const fixed = (digits: number) => (value: number) => value.toFixed(digits)

// Fruit floats in a cluster, pulled into a ball at the centre. The carousel on top is how you browse it:
// the fruit of the current slide is picked out of the cluster and held up to the camera, spinning.
export function Cluster3d() {
    const ref = useRef<HTMLDivElement>(null)
    const cluster = useRef<ClusterScene | null>(null)
    const [status, setStatus] = useState<Status>('loading')
    // Add ?colliders to the page's address to start with the collision shapes showing
    const [settings, setSettings] = useState<ClusterSettings>(() => ({
        ...defaultClusterSettings,
        showColliders: new URLSearchParams(window.location.search).has('colliders'),
    }))
    // The scene is made once, with the settings of that moment; later changes go through update()
    const initialSettings = useRef(settings)

    useEffect(() => {
        if (!isWebGLAvailable()) {
            queueMicrotask(() => setStatus('no-webgl'))
            return
        }
        const scene = createClusterScene(ref.current!, initialSettings.current)
        scene.focus(0) // the carousel starts on the first slide
        cluster.current = scene
        let live = true
        scene.ready.then(
            () => live && setStatus('ready'),
            (error: unknown) => {
                if (!live) return
                console.error(error)
                setStatus('error')
            },
        )
        return () => {
            live = false
            cluster.current = null
            scene.dispose()
        }
    }, [])

    const update = (changes: Partial<ClusterSettings>) => {
        setSettings((current) => ({ ...current, ...changes }))
        cluster.current?.update(changes)
    }

    const stats = usePolled(useCallback(() => cluster.current?.stats() ?? noStats, []))

    return (
        <div className="relative h-128 w-full overflow-hidden rounded-xl bg-neutral-900 group-data-[fullscreen]/demo:h-full">
            <div ref={ref} className="absolute inset-0" />
            {status !== 'ready' && (
                <p role="status" className="absolute inset-0 grid place-items-center text-sm text-neutral-400">
                    {messages[status]}
                </p>
            )}
            {/* There whether or not the 3D loads: it holds the content, the scene only illustrates it */}
            <FruitCarousel
                onSlideChange={(index) => cluster.current?.focus(index)}
                className="absolute inset-x-3 bottom-3 z-10 sm:inset-x-auto sm:start-3 sm:w-80"
            />
            {status === 'ready' && (
                <GuiPanel title="Scene controls">
                    <GuiFolder title="Fruit">
                        <GuiSlider label="Per fruit" value={settings.countPerFruit} min={1} max={30} onCommit={(v) => update({ countPerFruit: v })} />
                        <GuiButton onClick={() => cluster.current?.respawn()}>Scatter</GuiButton>
                    </GuiFolder>

                    <GuiFolder title="Physics">
                        <GuiSlider label="Pull" value={settings.pull} min={0} max={15} step={0.1} format={fixed(1)} onChange={(v) => update({ pull: v })} />
                        <GuiSlider label="Damping" value={settings.damping} min={0} max={5} step={0.1} format={fixed(1)} onChange={(v) => update({ damping: v })} />
                        <GuiSlider label="Wander" value={settings.wander} min={0} max={8} step={0.1} format={fixed(1)} onChange={(v) => update({ wander: v })} />
                        <GuiSlider label="Wander speed" value={settings.wanderSpeed} min={0.05} max={2} step={0.05} format={fixed(2)} onChange={(v) => update({ wanderSpeed: v })} />
                        <GuiSlider label="Swirl" value={settings.swirl} min={0} max={3} step={0.1} format={fixed(1)} onChange={(v) => update({ swirl: v })} />
                        <GuiSlider label="Speed" value={settings.speed} min={0.1} max={3} step={0.1} format={(v) => `${v.toFixed(1)}×`} onChange={(v) => update({ speed: v })} />
                        <GuiSlider label="Bounciness" value={settings.bounciness} min={0} max={1} step={0.05} format={fixed(2)} onChange={(v) => update({ bounciness: v })} />
                        <GuiSlider label="Friction" value={settings.friction} min={0} max={1} step={0.05} format={fixed(2)} onChange={(v) => update({ friction: v })} />
                        <GuiToggle label="Paused" checked={settings.paused} onChange={(v) => update({ paused: v })} />
                    </GuiFolder>

                    <GuiFolder title="Pulse">
                        <GuiSlider label="Every" value={settings.pulseEvery} min={0} max={20} step={0.5} format={(v) => (v ? `${v} s` : 'Off')} onChange={(v) => update({ pulseEvery: v })} />
                        <GuiSlider label="Strength" value={settings.pulseStrength} min={0} max={12} step={0.5} format={(v) => `${v} m/s`} onChange={(v) => update({ pulseStrength: v })} />
                        <GuiButton onClick={() => cluster.current?.pulse()}>Pulse now</GuiButton>
                    </GuiFolder>

                    <GuiFolder title="Colliders">
                        {/* Rebuilding takes a moment on these dense models, so it waits for the slider to be let go */}
                        <GuiSlider
                            label="Collider triangles"
                            value={settings.colliderTriangles}
                            min={12}
                            max={1000}
                            step={4}
                            onCommit={(v) => update({ colliderTriangles: v })}
                        />
                        <GuiToggle label="Show colliders" checked={settings.showColliders} onChange={(v) => update({ showColliders: v })} />
                    </GuiFolder>

                    <GuiFolder title="Stats">
                        <GuiReadouts
                            items={[
                                { label: 'FPS', value: stats.fps || '–' },
                                { label: 'Bodies (awake)', value: `${stats.bodies} (${stats.awake})` },
                                { label: 'Draw calls', value: stats.drawCalls },
                                { label: 'Drawn (all copies)', value: number(stats.renderedTriangles) },
                                { label: 'Model tris (one each)', value: number(stats.modelTriangles) },
                                { label: 'Collider tris (one each)', value: number(stats.colliderTriangles) },
                                { label: 'Collider build', value: stats.rebuilding ? 'building…' : `${number(stats.simplifyMs)} ms` },
                            ]}
                        />
                    </GuiFolder>
                </GuiPanel>
            )}
        </div>
    )
}
