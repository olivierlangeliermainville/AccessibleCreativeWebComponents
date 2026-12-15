import { vi } from 'vitest'
import { BoxGeometry, Color, DoubleSide, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, ShaderMaterial, Texture } from 'three'
import { createToonStyle } from './toon'

describe('createToonStyle', () => {
    it('keeps the original colour and texture, and only reads the texture when there is one', () => {
        const map = new Texture()
        const textured = new MeshStandardMaterial({ color: 0xff8800, map, side: DoubleSide })
        const plain = new MeshBasicMaterial({ color: 0x00ff00 })
        const toon = createToonStyle()

        const a = toon.materialFor(textured)
        expect(a).toBeInstanceOf(ShaderMaterial)
        expect(a.uniforms.uMap.value).toBe(map)
        expect((a.uniforms.uColor.value as Color).equals(textured.color)).toBe(true)
        expect(a.defines).toHaveProperty('USE_TOON_MAP')
        expect(a.side).toBe(DoubleSide)

        const b = toon.materialFor(plain)
        expect(b.defines).not.toHaveProperty('USE_TOON_MAP')
    })

    it('makes one toon material per original, and set() changes them all at once', () => {
        const toon = createToonStyle({ bands: 3 })
        const one = new MeshStandardMaterial()
        const two = new MeshStandardMaterial()

        expect(toon.materialFor(one)).toBe(toon.materialFor(one))
        toon.set({ bands: 5, outline: 0, saturation: 2 })
        for (const material of [toon.materialFor(one), toon.materialFor(two)]) {
            expect(material.uniforms.uBands.value).toBe(5)
            expect(material.uniforms.uOutline.value).toBe(0)
            expect(material.uniforms.uSaturation.value).toBe(2)
        }
    })

    it('rounds bands and colour steps to whole numbers, with at least one band', () => {
        const toon = createToonStyle({ bands: 0.2, posterize: 4.6 })
        const material = toon.materialFor(new MeshStandardMaterial())
        expect(material.uniforms.uBands.value).toBe(1)
        expect(material.uniforms.uPosterize.value).toBe(5)
    })

    it('apply() swaps every mesh to its toon material, and the returned function puts the originals back', () => {
        const model = new Group()
        const skin = new MeshStandardMaterial()
        const parts = [new MeshStandardMaterial(), new MeshStandardMaterial()]
        const single = new Mesh(new BoxGeometry(), skin)
        const multi = new Mesh(new BoxGeometry(), parts)
        model.add(single, multi)
        const toon = createToonStyle()

        const restore = toon.apply(model)
        expect(single.material).toBe(toon.materialFor(skin))
        expect(multi.material).toEqual(parts.map(toon.materialFor))

        restore()
        expect(single.material).toBe(skin)
        expect(multi.material).toBe(parts)
    })

    it('dispose() frees the toon materials but leaves the originals and their textures', () => {
        const map = new Texture()
        const original = new MeshStandardMaterial({ map })
        const toon = createToonStyle()
        const material = toon.materialFor(original)
        const freed = vi.fn()
        const textureFreed = vi.fn()
        material.addEventListener('dispose', freed)
        map.addEventListener('dispose', textureFreed)

        toon.dispose()
        expect(freed).toHaveBeenCalled()
        expect(textureFreed).not.toHaveBeenCalled()
        expect(toon.materialFor(original)).not.toBe(material) // a fresh one after dispose
    })
})
