import { computed, defineComponent, h, inject, provide, reactive, ref, useId, type InjectionKey, type SlotsType } from 'vue'
import { callHandler } from '../shared'

export type DisclosureState = { open: boolean }

type DisclosureContext = {
    open: boolean
    toggle: () => void
    panelId: string
}

const DisclosureKey: InjectionKey<DisclosureContext> = Symbol('Disclosure')

function useDisclosure() {
    const context = inject(DisclosureKey, null)
    if (!context) throw new Error('Disclosure parts must be used inside <Disclosure>')
    return context
}

// A button that shows and hides one piece of content ("Show details", "Read more").
// For a group of them, use Accordion.
//
// Uncontrolled: <Disclosure default-open>
// Controlled:   <Disclosure v-model:open="open">
export const Disclosure = defineComponent({
    name: 'Disclosure',
    props: {
        // Controlled. `default: undefined` keeps "not given" apart from false.
        open: { type: Boolean, default: undefined },
        // Uncontrolled starting value
        defaultOpen: Boolean,
    },
    emits: {
        'update:open': (open: boolean) => typeof open === 'boolean',
    },
    slots: Object as SlotsType<{ default?: (state: DisclosureState) => unknown }>,
    setup(props, { slots, emit }) {
        const ownOpen = ref(props.defaultOpen)
        const isControlled = computed(() => props.open !== undefined)
        const isOpen = computed(() => (isControlled.value ? props.open! : ownOpen.value))
        const panelId = useId()

        const toggle = () => {
            const next = !isOpen.value
            if (!isControlled.value) ownOpen.value = next
            emit('update:open', next)
        }

        provide(DisclosureKey, reactive({ open: isOpen, toggle, panelId }))

        // data-open lets you style anything inside from the root, e.g. group-data-[open]:rotate-180
        return () => h('div', { 'data-open': isOpen.value ? '' : undefined }, slots.default?.({ open: isOpen.value }) as never)
    },
})

// The button. Not wrapped in a heading: put it in one yourself if it introduces a section.
// Attributes and listeners go to the <button>. The slot gets { open }, to swap an icon.
export const DisclosureTrigger = defineComponent({
    name: 'DisclosureTrigger',
    inheritAttrs: false,
    slots: Object as SlotsType<{ default?: (state: DisclosureState) => unknown }>,
    setup(_, { slots, attrs }) {
        const disclosure = useDisclosure()

        return () => {
            const { onClick, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    type: 'button',
                    'aria-expanded': disclosure.open ? 'true' : 'false',
                    'aria-controls': disclosure.panelId,
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to cancel the toggle
                        if (event.defaultPrevented) return
                        disclosure.toggle()
                    },
                },
                slots.default?.({ open: disclosure.open }) as never,
            )
        }
    },
})

// The content. Stays in the DOM while closed, with `hidden`.
export const DisclosurePanel = defineComponent({
    name: 'DisclosurePanel',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const disclosure = useDisclosure()

        return () => h('div', { ...attrs, id: disclosure.panelId, hidden: !disclosure.open }, slots.default?.())
    },
})
