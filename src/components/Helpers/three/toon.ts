// A flat, cartoon "game" look for any model, keeping its own colours.
// Framework-neutral, shared by the React and Vue builds.

import { Color, Material, Mesh, ShaderMaterial, Texture, Vector3, type ColorRepresentation, type Object3D } from 'three'

export type ToonOptions = {
    bands?: number // steps of light, from lit to shadow (default 3)
    shadow?: number // how bright the darkest band is, 0..1 (default 0.45)
    outline?: number // ink line width at the silhouette, 0..1; 0 turns it off (default 0.3)
    outlineColor?: ColorRepresentation // default a dark ink
    posterize?: number // colour steps per channel, to flatten textures; 0 turns it off (default 5)
    saturation?: number // 1 keeps the colours, more makes them punchier (default 1.3)
    shine?: number // a hard white highlight, 0..1 (default 0.6)
    rim?: number // a light edge on the lit side, 0..1 (default 0.25)
    lightDirection?: [x: number, y: number, z: number] // where the light comes from, in world space (default [3, 6, 4])
    // The cartoon shadow a copy goes into when its colour (setColor) is darker than white: see createToonStyle
    dimColor?: ColorRepresentation // the colour dimmed copies drain toward (default a cool indigo)
    halftone?: number // size of the comic dots on dimmed copies, in pixels; 0 turns them off (default 6)
}

export type ToonStyle = {
    /** The toon version of `original`: made once per material, then reused. */
    materialFor: (original: Material) => ShaderMaterial
    /** Gives every mesh in `object` its toon material. Returns a function that puts the originals back. */
    apply: (object: Object3D) => () => void
    /** Changes the look of every toon material at once. */
    set: (options: ToonOptions) => void
    /** Frees the toon materials. The originals and their textures are left alone. */
    dispose: () => void
}

const vertexShader = /* glsl */ `
    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewDirection;
    varying vec3 vTint;

    void main() {
        vUv = uv;
        // A colour per copy (InstancedMesh.setColorAt, or setColor from createInstances): its brightness sets
        // how far the copy goes into the cartoon shadow, its hue tints it
        vTint = vec3(1.0);
        #ifdef USE_INSTANCING_COLOR
            vTint = instanceColor;
        #endif
        mat4 model = modelMatrix;
        #ifdef USE_INSTANCING
            model = modelMatrix * instanceMatrix;
        #endif
        vec4 world = model * vec4(position, 1.0);
        vNormal = normalize(mat3(model) * normal); // fine for models scaled the same on every axis
        vViewDirection = normalize(cameraPosition - world.xyz);
        gl_Position = projectionMatrix * viewMatrix * world;
    }
`

const fragmentShader = /* glsl */ `
    uniform vec3 uColor;
    #ifdef USE_TOON_MAP
        uniform sampler2D uMap;
    #endif
    uniform float uBands;
    uniform float uShadow;
    uniform float uOutline;
    uniform vec3 uOutlineColor;
    uniform float uPosterize;
    uniform float uSaturation;
    uniform float uShine;
    uniform float uRim;
    uniform vec3 uLightDirection;
    uniform vec3 uDimColor;
    uniform float uHalftone;

    varying vec2 vUv;
    varying vec3 vNormal;
    varying vec3 vViewDirection;
    varying vec3 vTint;

    void main() {
        // The original colour: the material's colour times its texture
        vec3 base = uColor;
        #ifdef USE_TOON_MAP
            base *= texture2D(uMap, vUv).rgb;
        #endif

        // Flatter colours: fewer steps per channel (in display space, so the steps look even), then more saturation
        if (uPosterize > 0.5) {
            vec3 shown = pow(base, vec3(1.0 / 2.2));
            shown = floor(shown * uPosterize + 0.5) / uPosterize;
            base = pow(shown, vec3(2.2));
        }
        float grey = dot(base, vec3(0.2126, 0.7152, 0.0722));
        base = max(mix(vec3(grey), base, uSaturation), 0.0);

        vec3 n = normalize(vNormal);
        if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(vViewDirection);
        vec3 l = normalize(uLightDirection);

        // Cel shading: the light cut into a few hard bands
        float diffuse = max(dot(n, l), 0.0);
        float band = uBands > 1.0 ? ceil(diffuse * uBands) / uBands : step(0.01, diffuse);
        vec3 color = base * mix(uShadow, 1.0, band);

        // A hard highlight, and a light edge on the lit side
        float highlight = step(0.97, dot(reflect(-l, n), v));
        color += highlight * uShine;
        float facing = dot(n, v);
        color += step(1.0 - uRim * 0.5, 1.0 - facing) * step(0.3, diffuse) * uRim;

        // The copy's own colour: how bright it is says how far into the cartoon shadow the copy goes
        // (white: not at all), and its hue tints the result
        float lit = clamp(max(max(vTint.r, vTint.g), vTint.b), 0.0, 1.0);
        float dim = 1.0 - lit;
        vec3 hue = lit > 0.001 ? vTint / lit : vec3(1.0);
        // Worked out before the branch: derivatives (fwidth) aren't reliable inside one that differs per pixel
        vec2 cell = fract(gl_FragCoord.xy / max(uHalftone, 1.0)) - 0.5;
        float soft = fwidth(length(cell)) + 0.001;
        if (dim > 0.001) {
            // The cartoon shadow: two flat tones, no shine or rim, the colours drained toward dimColor
            vec3 drained = mix(vec3(grey), base, 0.35);
            vec3 shade = mix(drained * 0.6, uDimColor, 0.5) * (diffuse > 0.35 ? 1.0 : 0.65);

            // Comic halftone dots on the side away from the light, bigger the darker it gets
            if (uHalftone > 0.5) {
                float radius = 0.55 * sqrt(clamp((1.0 - diffuse) * dim, 0.0, 1.0));
                float dots = 1.0 - smoothstep(radius - soft, radius + soft, length(cell));
                shade = mix(shade, shade * 0.45, dots);
            }
            color = mix(color, shade, dim);
        }
        color *= hue;

        // Ink where the surface turns away from the camera, smoothed over a pixel so it isn't jagged
        if (uOutline > 0.0) {
            float edge = fwidth(facing);
            float ink = 1.0 - smoothstep(uOutline - edge, uOutline + edge, facing);
            color = mix(color, uOutlineColor, ink);
        }

        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
    }
`

/**
 * A flat, cartoon look: cel-shaded bands, flattened colours, an ink outline and a hard shine.
 * Each original material's colour and texture are kept. Works with instancing (createInstances).
 * Normal, roughness and other maps are left out on purpose: the look is flat.
 * With instancing, each copy's colour (`setColor`) puts it in a cartoon shadow: white leaves it as is,
 * grey sends it part of the way, black all the way (drained colours, flat tones, halftone dots).
 * A coloured setColor also tints the copy.
 *
 * ```ts
 * const toon = createToonStyle({ bands: 3, outline: 0.3 })
 * const restore = toon.apply(model.object) // before createInstances, so the copies get it too
 * toon.set({ bands: 4 })                    // live, on every material at once
 * ```
 */
export function createToonStyle(options: ToonOptions = {}): ToonStyle {
    // One set of uniforms, shared by every toon material, so set() changes them all at once
    const shared = {
        uBands: { value: 3 },
        uShadow: { value: 0.45 },
        uOutline: { value: 0.3 },
        uOutlineColor: { value: new Color(0x1a1022) },
        uPosterize: { value: 5 },
        uSaturation: { value: 1.3 },
        uShine: { value: 0.6 },
        uRim: { value: 0.25 },
        uLightDirection: { value: new Vector3(3, 6, 4) },
        uDimColor: { value: new Color(0x2b2563) },
        uHalftone: { value: 6 },
    }

    const set = (changes: ToonOptions) => {
        if (changes.bands !== undefined) shared.uBands.value = Math.max(1, Math.round(changes.bands))
        if (changes.shadow !== undefined) shared.uShadow.value = changes.shadow
        if (changes.outline !== undefined) shared.uOutline.value = changes.outline
        if (changes.outlineColor !== undefined) shared.uOutlineColor.value.set(changes.outlineColor)
        if (changes.posterize !== undefined) shared.uPosterize.value = Math.max(0, Math.round(changes.posterize))
        if (changes.saturation !== undefined) shared.uSaturation.value = changes.saturation
        if (changes.shine !== undefined) shared.uShine.value = changes.shine
        if (changes.rim !== undefined) shared.uRim.value = changes.rim
        if (changes.dimColor !== undefined) shared.uDimColor.value.set(changes.dimColor)
        if (changes.halftone !== undefined) shared.uHalftone.value = Math.max(0, changes.halftone)
        if (changes.lightDirection !== undefined) shared.uLightDirection.value.set(...changes.lightDirection)
    }
    set(options)

    const made = new Map<Material, ShaderMaterial>()

    const materialFor = (original: Material) => {
        let toon = made.get(original)
        if (toon) return toon

        const source = original as Material & { color?: Color; map?: Texture | null }
        const map = source.map ?? null
        toon = new ShaderMaterial({
            name: `${original.name || 'material'} (toon)`,
            vertexShader,
            fragmentShader,
            uniforms: {
                ...shared,
                uColor: { value: source.color?.clone() ?? new Color(0xffffff) },
                uMap: { value: map },
            },
            defines: map ? { USE_TOON_MAP: '' } : {},
            side: original.side,
        })
        made.set(original, toon)
        return toon
    }

    return {
        materialFor,
        apply(object) {
            const originals = new Map<Mesh, Material | Material[]>()
            object.traverse((child) => {
                if (!(child instanceof Mesh)) return
                originals.set(child, child.material)
                child.material = Array.isArray(child.material) ? child.material.map(materialFor) : materialFor(child.material)
            })
            return () => originals.forEach((material, mesh) => (mesh.material = material))
        },
        set,
        dispose() {
            made.forEach((toon) => toon.dispose())
            made.clear()
        },
    }
}
