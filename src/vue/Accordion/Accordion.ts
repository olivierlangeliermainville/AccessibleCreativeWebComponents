import { defineComponent, h, inject, provide, reactive, ref, toRef, type InjectionKey, type PropType } from 'vue'

export type AccordionType = 'single' | 'multiple'

type AccordionContext = {
    type: AccordionType
    openId: string | null
    setOpenId: (id: string | null) => void
}

const AccordionKey: InjectionKey<AccordionContext> = Symbol('Accordion')

// Items use this to check if they're inside an Accordion (null if not)
export function useAccordion() {
    return inject(AccordionKey, null)
}

export const Accordion = defineComponent({
    name: 'Accordion',
    props: {
        type: { type: String as PropType<AccordionType>, default: 'single' },
        // The `value` of the item open at first (single mode)
        defaultValue: String,
    },
    setup(props, { slots }) {
        const openId = ref<string | null>(props.defaultValue ?? null)
        const containerRef = ref<HTMLElement | null>(null)

        provide(
            AccordionKey,
            reactive({
                type: toRef(props, 'type'),
                openId,
                setOpenId: (id: string | null) => {
                    openId.value = id
                },
            }),
        )

        const onKeydown = (event: KeyboardEvent) => {
            const container = containerRef.value
            if (!container) return

            // Only react to keys pressed while a trigger has focus
            const current = (event.target as HTMLElement).closest('[data-accordion-trigger]')
            if (!current) return

            const triggers = Array.from(
                container.querySelectorAll<HTMLButtonElement>('[data-accordion-trigger]:not(:disabled)'),
            )
            const index = triggers.indexOf(current as HTMLButtonElement)
            if (index === -1) return

            let next: HTMLButtonElement | undefined

            switch (event.key) {
                case 'ArrowDown':
                    next = triggers[(index + 1) % triggers.length]
                    break
                case 'ArrowUp':
                    next = triggers[(index - 1 + triggers.length) % triggers.length]
                    break
                case 'Home':
                    next = triggers[0]
                    break
                case 'End':
                    next = triggers[triggers.length - 1]
                    break
                default:
                    return
            }

            event.preventDefault()
            next?.focus()
        }

        // Your own @keydown is merged with this one, not replaced
        return () => h('div', { ref: containerRef, onKeydown }, slots.default?.())
    },
})
