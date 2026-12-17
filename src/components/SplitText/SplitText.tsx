"use client"
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ElementType, type ReactNode } from 'react'
import { groupByLine, SPLIT_STEP, splitChars, splitDelay, splitWords, type SplitBy } from '../Helpers/split'

export type SplitTextProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
    text: string
    by?: SplitBy
    // The element to render, e.g. 'p' or 'h2'
    as?: ElementType
    // ms between one piece and the next. Defaults: lines 120, words 40, chars 15
    step?: number
    // ms before the first piece
    start?: number
    // Class on every piece: where the animation goes
    pieceClassName?: string
}

// Hidden visually, still read by screen readers
const visuallyHidden: CSSProperties = {
    position: 'absolute',
    width: '1px',
    height: '1px',
    padding: 0,
    margin: '-1px',
    overflow: 'hidden',
    clip: 'rect(0, 0, 0, 0)',
    clipPath: 'inset(50%)',
    whiteSpace: 'nowrap',
    border: 0,
}

// useLayoutEffect warns on the server; there's nothing to measure there anyway
const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

// false on the server and while hydrating, true after: the plain words of by="lines" are shown on
// the server render and hidden once the page runs (they're only there to be measured)
const noSubscribe = () => () => {}
const isClient = () => true
const isServer = () => false

// The pieces with a space between each, as text, so the line can wrap there
const spaced = (nodes: ReactNode[]) => nodes.map((node, i) => (
    <Fragment key={i}>
        {node}
        {i < nodes.length - 1 ? ' ' : null}
    </Fragment>
))

// Text split into pieces (lines, words or characters) for animating one after the other.
// Unstyled: give the animation through pieceClassName. Each piece carries its animation-delay, so
// a CSS animation on that class plays piece by piece. Wrap it in prefers-reduced-motion yourself
// (e.g. Tailwind's motion-safe:), so with reduced motion the text simply shows.
//
//   <SplitText text="Hello there" by="words" as="h2" pieceClassName="motion-safe:animate-rise" />
//
// Screen readers get the text once, whole, from a visually hidden copy; the pieces are hidden
// from them, so nothing is read out piece by piece.
//
// by="lines" splits where the text actually wraps on screen, so it's measured in the browser
// after layout, and again whenever its width changes (or it goes from hidden to shown). Before
// that (server render, no JavaScript) the text shows as plain words.
export default function SplitText({ text, by = 'words', as: Tag = 'span', step, start = 0, pieceClassName, ...props }: SplitTextProps) {
    const stepMs = step ?? SPLIT_STEP[by]
    const words = useMemo(() => splitWords(text), [text])
    // For chars: each word's characters, numbered across the whole text for their delays.
    // Kept per word so a word never breaks across two lines.
    const charsByWord = useMemo(() => {
        let n = 0
        return words.map((word) => splitChars(word).map((char) => ({ char, index: n++ })))
    }, [words])

    // ── Lines ────────────────────────────────────────────────────────────────
    const root = useRef<HTMLElement>(null)
    const measurer = useRef<HTMLSpanElement>(null)
    const mounted = useSyncExternalStore(noSubscribe, isClient, isServer)
    // Bumped on each width change, to measure again
    const [width, setWidth] = useState(0)
    // The lines last measured, for this text at this width. Any other text or width shows plain
    // words again, to see where they wrap, until they're measured.
    const [measured, setMeasured] = useState<{ text: string; width: number; lines: string[] } | null>(null)
    const lines = by === 'lines' && measured && measured.text === text && measured.width === width ? measured.lines : null

    useIsomorphicLayoutEffect(() => {
        const el = measurer.current
        if (by !== 'lines' || width === 0 || !el || el.getClientRects().length === 0) return // hidden: measured once it's shown
        setMeasured({ text, width, lines: groupByLine(Array.from(el.children)).map((line) => line.map((word) => word.textContent).join(' ')) })
    }, [by, text, width])

    useEffect(() => {
        if (by !== 'lines' || typeof ResizeObserver === 'undefined' || !root.current) return
        // Only a width change can move the line breaks
        const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)))
        observer.observe(root.current)
        return () => observer.disconnect()
    }, [by])

    // ── Render ───────────────────────────────────────────────────────────────
    const piece = (content: string, index: number, display: CSSProperties['display'], key: string | number = index) => (
        <span key={key} className={pieceClassName} style={{ display, animationDelay: splitDelay(index, stepMs, start) }}>
            {content}
        </span>
    )

    let pieces: ReactNode
    if (by === 'chars') {
        pieces = spaced(
            charsByWord.map((chars, w) => (
                <span key={w} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
                    {chars.map((c) => piece(c.char, c.index, 'inline-block'))}
                </span>
            )),
        )
    } else if (by === 'lines' && lines) {
        pieces = lines.map((line, i) => piece(line, i, 'block', `${i}:${line}`))
    } else if (by === 'lines') {
        // Lines, before they're measured: plain words, laid out but not shown yet once the page is
        // running (shown on the server render, where nothing would measure them)
        pieces = (
            <span ref={measurer} style={mounted ? { visibility: 'hidden' } : undefined}>
                {spaced(words.map((word, i) => <span key={i}>{word}</span>))}
            </span>
        )
    } else {
        pieces = spaced(words.map((word, i) => piece(word, i, 'inline-block')))
    }

    return (
        <Tag {...props} ref={root}>
            <span style={visuallyHidden}>{text}</span>
            <span aria-hidden="true">{pieces}</span>
        </Tag>
    )
}
