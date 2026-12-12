import { defineComponent, h, ref } from 'vue'
import { skipTo, visuallyHiddenStyle } from '../../components/Landmarks/dom'
import { callHandler } from '../shared'

// "Skip to main content": the first thing keyboard users reach, so they don't tab through the
// whole header on every page. Put it first in <body>. Attributes and listeners go to the <a>.
export const SkipLink = defineComponent({
    name: 'SkipLink',
    inheritAttrs: false,
    props: {
        // The id to skip to, as a hash. Falls back to the page's <main> when no element has that id
        href: { type: String, default: '#main' },
        // Hidden until it has focus (default). false keeps it visible all the time
        hideUntilFocused: { type: Boolean, default: true },
    },
    setup(props, { slots, attrs }) {
        const focused = ref(false)

        return () => {
            const { onFocus, onBlur, onClick, style, ...rest } = attrs
            return h(
                'a',
                {
                    ...rest,
                    href: props.href,
                    'data-skip-link': '',
                    // While hidden, only the hiding style applies; once focused, yours does
                    style: props.hideUntilFocused && !focused.value ? [style, visuallyHiddenStyle] : style,
                    onFocus: (event: FocusEvent) => {
                        callHandler(onFocus, event)
                        focused.value = true
                    },
                    onBlur: (event: FocusEvent) => {
                        callHandler(onBlur, event)
                        focused.value = false
                    },
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        if (event.defaultPrevented) return
                        // The hash still changes and scrolls; this also moves focus there
                        skipTo(props.href)
                    },
                },
                slots.default?.() ?? 'Skip to main content',
            )
        }
    },
})
