import { cloneVNode, defineComponent, h, inject, provide, toRef, type InjectionKey, type Ref } from 'vue'
import { Link } from '../Link/Link'
import { flattenVNodes } from '../shared'

const SeparatorKey: InjectionKey<Ref<string | undefined>> = Symbol('BreadcrumbSeparator')

// The trail of pages leading to this one. A <nav> named "Breadcrumb" (change it with aria-label)
// around an ordered list. Attributes go to the <nav>.
// A `#separator` slot draws something richer than the `separator` text between items.
export const Breadcrumb = defineComponent({
    name: 'Breadcrumb',
    props: {
        // Drawn between items, hidden from screen readers (the list already says "3 of 4")
        separator: String,
        // Class for the <ol> inside the <nav>
        listClass: String,
    },
    setup(props, { slots }) {
        provide(SeparatorKey, toRef(props, 'separator'))

        return () => {
            const items = flattenVNodes(slots.default?.())
            const separator = slots.separator
            return h('nav', { 'aria-label': 'Breadcrumb' }, [
                h(
                    'ol',
                    { class: props.listClass },
                    // Tell each item whether it's the first, so no separator leads the list
                    items.map((item, i) =>
                        cloneVNode(item, { separatorBefore: i > 0, ...(separator ? { separatorSlot: separator } : {}) }),
                    ),
                ),
            ])
        }
    },
})

// One step in the trail. Attributes go to the link (or the text span for a current item without href).
export const BreadcrumbItem = defineComponent({
    name: 'BreadcrumbItem',
    inheritAttrs: false,
    props: {
        href: String,
        // The page the user is on: aria-current="page". Without href it renders as text
        current: Boolean,
        // Set by Breadcrumb; you don't need to pass them
        separatorBefore: Boolean,
        separatorSlot: Function,
    },
    setup(props, { slots, attrs }) {
        const separator = inject(SeparatorKey, undefined)

        return () => {
            const mark = props.separatorSlot?.() ?? separator?.value
            return h('li', { 'data-current': props.current ? '' : undefined }, [
                props.separatorBefore && mark ? h('span', { 'aria-hidden': 'true', 'data-separator': '' }, mark) : null,
                props.href
                    ? h(Link, { ...attrs, href: props.href, current: props.current ? 'page' : undefined }, slots)
                    : h('span', { ...attrs, 'aria-current': props.current ? 'page' : undefined }, slots.default?.()),
            ])
        }
    },
})
