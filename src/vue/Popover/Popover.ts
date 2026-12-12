import {
    computed,
    defineComponent,
    h,
    inject,
    onBeforeUnmount,
    onMounted,
    provide,
    reactive,
    ref,
    useId,
    watch,
    type InjectionKey,
    type PropType,
} from 'vue'
import { focusInitial } from '../../components/Dialog/dom'
import { contains, onPressOutside } from '../../components/Menu/dom'
import { callHandler } from '../shared'

type PopoverContext = {
    open: boolean
    show: () => void
    close: (returnFocus: boolean) => void
    trigger: HTMLElement | null
    content: HTMLElement | null
    setTrigger: (el: HTMLElement | null) => void
    setContent: (el: HTMLElement | null) => void
    contentId: string
    titleId: string
    hasTitle: boolean
    setHasTitle: (has: boolean) => void
}

const PopoverKey: InjectionKey<PopoverContext> = Symbol('Popover')

function usePopover() {
    const context = inject(PopoverKey, null)
    if (!context) throw new Error('Popover parts must be used inside <Popover>')
    return context
}

// Holds the state. The <div> it renders is there to position the popover against: give it
// `relative` and the content `absolute`. data-open is set while it's open.
//
// Uncontrolled: <Popover default-open>      Controlled: <Popover v-model:open="open">
export const Popover = defineComponent({
    name: 'Popover',
    props: {
        // Controlled. `default: undefined` keeps "not given" apart from false.
        open: { type: Boolean, default: undefined },
        // Uncontrolled starting value
        defaultOpen: Boolean,
    },
    emits: {
        'update:open': (open: boolean) => typeof open === 'boolean',
    },
    setup(props, { slots, emit }) {
        const ownOpen = ref(props.defaultOpen)
        const isControlled = computed(() => props.open !== undefined)
        const isOpen = computed(() => (isControlled.value ? props.open! : ownOpen.value))
        const trigger = ref<HTMLElement | null>(null)
        const content = ref<HTMLElement | null>(null)
        const hasTitle = ref(false)

        const setOpen = (next: boolean) => {
            if (next === isOpen.value) return
            if (!isControlled.value) ownOpen.value = next
            emit('update:open', next)
        }

        provide(
            PopoverKey,
            reactive({
                open: isOpen,
                show: () => setOpen(true),
                close: (returnFocus: boolean) => {
                    setOpen(false)
                    if (returnFocus) trigger.value?.focus()
                },
                trigger,
                content,
                setTrigger: (el: HTMLElement | null) => {
                    trigger.value = el
                },
                setContent: (el: HTMLElement | null) => {
                    content.value = el
                },
                contentId: useId(),
                titleId: useId(),
                hasTitle,
                setHasTitle: (has: boolean) => {
                    hasTitle.value = has
                },
            }),
        )

        return () => h('div', { 'data-open': isOpen.value ? '' : undefined }, slots.default?.())
    },
})

// The button that opens and closes the popover. Attributes and listeners go to the <button>.
export const PopoverTrigger = defineComponent({
    name: 'PopoverTrigger',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const popover = usePopover()

        return () => {
            const { onClick, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    ref: (el: unknown) => popover.setTrigger(el as HTMLElement | null),
                    type: 'button',
                    'aria-haspopup': 'dialog',
                    'aria-expanded': popover.open ? 'true' : 'false',
                    'aria-controls': popover.open ? popover.contentId : undefined,
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to keep it as it is
                        if (event.defaultPrevented) return
                        if (popover.open) popover.close(false)
                        else popover.show()
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// The floating panel: a non-modal dialog. The page around it stays usable; Escape, a press
// outside or moving focus out closes it. Name it with Popover.Title or aria-label.
export const PopoverContent = defineComponent({
    name: 'PopoverContent',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const popover = usePopover()
        let stop: (() => void) | null = null

        // Watchers that touch the DOM start once mounted, so nothing runs on the server
        onMounted(() => {
            watch(
                () => popover.open,
                (open) => {
                    stop?.()
                    stop = null
                    if (!open || !popover.content) return
                    focusInitial(popover.content)
                    stop = onPressOutside(() => [popover.content, popover.trigger], () => popover.close(false))
                },
                { immediate: true, flush: 'post' },
            )
        })
        onBeforeUnmount(() => stop?.())

        return () => {
            const { onKeydown, onFocusout, ...rest } = attrs
            return h(
                'div',
                {
                    'aria-labelledby': rest['aria-label'] ? undefined : popover.hasTitle ? popover.titleId : undefined,
                    ...rest,
                    ref: (el: unknown) => popover.setContent(el as HTMLElement | null),
                    id: popover.contentId,
                    role: 'dialog',
                    hidden: !popover.open,
                    onKeydown: (event: KeyboardEvent) => {
                        callHandler(onKeydown, event)
                        if (event.defaultPrevented || event.key !== 'Escape') return
                        // Stop here, so a Dialog around the popover stays open
                        event.preventDefault()
                        event.stopPropagation()
                        popover.close(true)
                    },
                    onFocusout: (event: FocusEvent) => {
                        callHandler(onFocusout, event)
                        // Focus moved somewhere else on the page (Tab past the end, a click on another field)
                        if (event.relatedTarget && !contains(event.relatedTarget, popover.content, popover.trigger)) {
                            popover.close(false)
                        }
                    },
                },
                slots.default?.(),
            )
        }
    },
})

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

// Names the popover (aria-labelledby). A heading, h2 by default.
export const PopoverTitle = defineComponent({
    name: 'PopoverTitle',
    props: {
        headingTag: { type: String as PropType<HeadingTag>, default: 'h2' },
    },
    setup(props, { slots }) {
        const popover = usePopover()
        popover.setHasTitle(true)
        onBeforeUnmount(() => popover.setHasTitle(false))
        return () => h(props.headingTag, { id: popover.titleId }, slots.default?.())
    },
})

// A button that closes the popover and gives focus back to the trigger
export const PopoverClose = defineComponent({
    name: 'PopoverClose',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const popover = usePopover()

        return () => {
            const { onClick, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    type: 'button',
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        if (event.defaultPrevented) return
                        popover.close(true)
                    },
                },
                slots.default?.(),
            )
        }
    },
})
