import { afterEach, describe, expect, it, vi } from 'vitest'
import { onThemeChange, THEME_CHANGE, themeColor } from './theme'

afterEach(() => vi.useRealTimers())

describe('theme', () => {
    it('falls back when the colour cannot be read', () => {
        expect(themeColor('red', document.body, 0x123456)).toBe(0x123456)
    })

    it('calls back once per frame on THEME_CHANGE, and stops', async () => {
        const el = document.createElement('div')
        document.body.append(el)
        const callback = vi.fn()
        const stop = onThemeChange(el, callback)
        document.dispatchEvent(new Event(THEME_CHANGE))
        document.dispatchEvent(new Event(THEME_CHANGE))
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 20)))
        expect(callback).toHaveBeenCalledTimes(1)
        stop()
        document.dispatchEvent(new Event(THEME_CHANGE))
        await new Promise((r) => setTimeout(r, 40))
        expect(callback).toHaveBeenCalledTimes(1)
        el.remove()
    })
})
