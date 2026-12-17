// Helpers for animating text piece by piece. Framework-neutral: the SplitText components
// (React and Vue) are built on them, and they work on their own too.

export type SplitBy = 'lines' | 'words' | 'chars'

// Default ms between one piece and the next
export const SPLIT_STEP: Record<SplitBy, number> = { lines: 120, words: 40, chars: 15 }

// The words of a text. Runs of spaces and line breaks count as one gap; words keep their
// punctuation ("elsewhere." stays one word).
export function splitWords(text: string): string[] {
    return text.split(/\s+/).filter(Boolean)
}

// The characters of a text as people see them: "é" or an emoji with a skin tone stays one
// character, where text.split('') would cut it into pieces.
const graphemes = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null
export function splitChars(text: string): string[] {
    return graphemes ? Array.from(graphemes.segment(text), (s) => s.segment) : Array.from(text)
}

// Groups elements laid out in a line of text by the visual line they sit on, from their
// position on screen. Needs the elements to be shown (not display: none).
export function groupByLine<T extends Element>(elements: T[]): T[][] {
    const lines: T[][] = []
    let top: number | null = null
    for (const el of elements) {
        const elTop = Math.round(el.getBoundingClientRect().top)
        // A couple of pixels of slack, for fonts whose glyphs sit slightly off the line
        if (top === null || Math.abs(elTop - top) > 2) {
            lines.push([])
            top = elTop
        }
        lines[lines.length - 1].push(el)
    }
    return lines
}

// The animation delay of the piece at `index`: `start` ms before the first, then `step` ms
// between pieces
export function splitDelay(index: number, step: number, start = 0): string {
    return `${start + index * step}ms`
}
