import { describe, expect, it } from 'vitest'
import { splitChars, splitDelay, splitWords } from './split'

describe('split', () => {
    it('splits words on any run of whitespace and keeps punctuation', () => {
        expect(splitWords('  Two to\nfive  days, elsewhere. ')).toEqual(['Two', 'to', 'five', 'days,', 'elsewhere.'])
    })
    it('keeps accented letters and emoji whole', () => {
        expect(splitChars('Été 👍🏽')).toEqual(['É', 't', 'é', ' ', '👍🏽'])
        expect(splitChars('e\u0301')).toEqual(['e\u0301'])
    })
    it('staggers delays', () => {
        expect(splitDelay(0, 40, 200)).toBe('200ms')
        expect(splitDelay(3, 40, 200)).toBe('320ms')
    })
})
