import { computed, defineComponent, h, nextTick, onBeforeUnmount, onMounted, ref, watch, type PropType, type VNode } from 'vue'
import { groupByLine, SPLIT_STEP, splitChars, splitDelay, splitWords, type SplitBy } from '../../components/Helpers/split'
import { visuallyHidden } from '../shared'

// Text split into pieces (lines, words or characters) for animating one after the other.
// Unstyled: give the animation through pieceClass. Each piece carries its animation-delay, so a
// CSS animation on that class plays piece by piece. Wrap it in prefers-reduced-motion yourself
// (e.g. Tailwind's motion-safe:), so with reduced motion the text simply shows.
//
//   <SplitText text="Hello there" by="words" as="h2" piece-class="motion-safe:animate-rise" />
//
// The animation runs whenever the text is shown, so inside a hidden panel it plays again each
// time the panel opens.
//
// Screen readers get the text once, whole, from a visually hidden copy; the pieces are hidden
// from them, so nothing is read out piece by piece.
//
// by="lines" splits where the text actually wraps on screen, so it's measured in the browser
// after layout, and again whenever its width changes (or it goes from hidden to shown). Before
// that (server render, no JavaScript) the text shows as plain words.
export const SplitText = defineComponent({
    name: 'SplitText',
    props: {
        text: { type: String, required: true },
        by: { type: String as PropType<SplitBy>, default: 'words' },
        // The element to render, e.g. 'p' or 'h2'
        as: { type: String, default: 'span' },
        // ms between one piece and the next. Defaults: lines 120, words 40, chars 15
        step: { type: Number, default: undefined },
        // ms before the first piece
        start: { type: Number, default: 0 },
        // Class on every piece: where the animation goes
        pieceClass: { type: [String, Array, Object] as PropType<string | string[] | Record<string, boolean>>, default: undefined },
    },
    setup(props) {
        const step = computed(() => props.step ?? SPLIT_STEP[props.by])
        const words = computed(() => splitWords(props.text))
        // For chars: each word's characters, numbered across the whole text for their delays.
        // Kept per word so a word never breaks across two lines.
        const charsByWord = computed(() => {
            let n = 0
            return words.value.map((word) => splitChars(word).map((char) => ({ char, index: n++ })))
        })

        // ── Lines ────────────────────────────────────────────────────────────
        const root = ref<HTMLElement | null>(null)
        const measurer = ref<HTMLElement | null>(null)
        const lines = ref<string[] | null>(null)
        const mounted = ref(false)

        async function measureLines() {
            lines.value = null // back to plain words, to see where they wrap
            await nextTick()
            const el = measurer.value
            if (!el || el.getClientRects().length === 0) return // hidden: measured once it's shown
            lines.value = groupByLine(Array.from(el.children)).map((line) => line.map((word) => word.textContent).join(' '))
        }

        let observer: ResizeObserver | null = null
        let width = -1
        onMounted(() => {
            mounted.value = true
            if (typeof ResizeObserver === 'undefined') return
            observer = new ResizeObserver(([entry]) => {
                if (props.by !== 'lines') return
                const w = Math.round(entry.contentRect.width)
                if (w === width) return // only a width change can move the line breaks
                width = w
                if (w > 0) void measureLines()
            })
            if (root.value) observer.observe(root.value)
        })
        onBeforeUnmount(() => observer?.disconnect())
        watch(
            () => [props.text, props.by],
            () => {
                if (props.by === 'lines' && mounted.value) void measureLines()
            },
        )

        // ── Render ───────────────────────────────────────────────────────────
        const piece = (text: string, index: number, display: string, key: string | number = index) =>
            h('span', { key, class: props.pieceClass, style: { display, animationDelay: splitDelay(index, step.value, props.start) } }, text)
        // The pieces with a space between each, as text, so the line can wrap there
        const spaced = (nodes: VNode[]) => nodes.flatMap((node, i) => (i < nodes.length - 1 ? [node, ' '] : [node]))

        function pieces() {
            if (props.by === 'chars') {
                return spaced(
                    charsByWord.value.map((chars, w) =>
                        h('span', { key: w, style: { display: 'inline-block', whiteSpace: 'nowrap' } }, chars.map((c) => piece(c.char, c.index, 'inline-block'))),
                    ),
                )
            }
            if (props.by === 'lines' && lines.value) {
                return lines.value.map((line, i) => piece(line, i, 'block', `${i}:${line}`))
            }
            if (props.by === 'lines') {
                // Lines, before they're measured: plain words, laid out but not shown yet once the
                // page is running (shown on the server render, where nothing would measure them)
                return [
                    h(
                        'span',
                        { ref: measurer, style: mounted.value ? { visibility: 'hidden' } : undefined },
                        spaced(words.value.map((word, i) => h('span', { key: i }, word))),
                    ),
                ]
            }
            return spaced(words.value.map((word, i) => piece(word, i, 'inline-block')))
        }

        return () =>
            h(props.as, { ref: root }, [h('span', { style: visuallyHidden }, props.text), h('span', { 'aria-hidden': 'true' }, pieces())])
    },
})
