import {
    computed,
    defineComponent,
    h,
    inject,
    provide,
    reactive,
    ref,
    useId,
    type InjectionKey,
    type PropType,
} from 'vue'
import { useAccordion } from './Accordion'
import { callHandler } from '../shared'

type ItemContext = {
    isOpen: boolean
    toggle: () => void
    triggerId: string
    panelId: string
}

const ItemKey: InjectionKey<ItemContext> = Symbol('AccordionItem')

function useItem() {
    const context = inject(ItemKey, null)
    if (!context) throw new Error('Accordion parts must be used inside <AccordionItem>')
    return context
}

// 1. The item: state + ids. Works on its own too, as a single disclosure.
export const AccordionItem = defineComponent({
    name: 'AccordionItem',
    props: {
        defaultOpen: Boolean,
        // Names the item, so the Accordion's defaultValue can open it
        value: String,
    },
    setup(props, { slots }) {
        const accordion = useAccordion()
        const ownOpen = ref(props.defaultOpen)
        const generatedId = useId()
        const triggerId = useId()
        const panelId = useId()

        const itemId = computed(() => props.value ?? generatedId)
        const isOpen = computed(() =>
            accordion?.type === 'single' ? accordion.openId === itemId.value : ownOpen.value,
        )

        const toggle = () => {
            if (accordion?.type === 'single') accordion.setOpenId(isOpen.value ? null : itemId.value)
            else ownOpen.value = !ownOpen.value
        }

        provide(ItemKey, reactive({ isOpen, toggle, triggerId, panelId }))

        return () => h('div', slots.default?.())
    },
})

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

// 2. The trigger: heading + button. Attributes and listeners go to the button.
export const AccordionTrigger = defineComponent({
    name: 'AccordionTrigger',
    inheritAttrs: false,
    props: {
        headingTag: { type: String as PropType<HeadingTag>, default: 'h3' },
    },
    setup(props, { slots, attrs }) {
        const item = useItem()

        return () => {
            const { onClick, ...rest } = attrs
            return h(props.headingTag, [
                h(
                    'button',
                    {
                        ...rest,
                        type: 'button',
                        id: item.triggerId,
                        'data-accordion-trigger': '',
                        'aria-expanded': item.isOpen,
                        'aria-controls': item.panelId,
                        onClick: (event: MouseEvent) => {
                            callHandler(onClick, event)
                            item.toggle()
                        },
                    },
                    slots.default?.(),
                ),
            ])
        }
    },
})

// 3. The panel: the content area
export const AccordionPanel = defineComponent({
    name: 'AccordionPanel',
    setup(_, { slots }) {
        const item = useItem()

        return () =>
            h(
                'div',
                {
                    id: item.panelId,
                    role: 'region',
                    'aria-labelledby': item.triggerId,
                    hidden: !item.isOpen,
                },
                slots.default?.(),
            )
    },
})
