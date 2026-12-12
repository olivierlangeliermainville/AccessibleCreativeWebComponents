import {
    computed,
    defineComponent,
    h,
    inject,
    markRaw,
    onBeforeUnmount,
    onMounted,
    provide,
    reactive,
    ref,
    toRef,
    useId,
    watch,
    type InjectionKey,
    type PropType,
} from 'vue'
import {
    createTooltipController,
    defaultTiming,
    isFocusVisible,
    onEscape,
} from '../../components/Tooltip/controller'
import { callHandler } from '../shared'

type TooltipContext = {
    open: boolean
    contentId: string
    kind: 'description' | 'label'
    controller: ReturnType<typeof createTooltipController>
}

const TooltipKey: InjectionKey<TooltipContext> = Symbol('Tooltip')

function useTooltip() {
    const context = inject(TooltipKey, null)
    if (!context) throw new Error('Tooltip parts must be used inside <Tooltip>')
    return context
}

// Holds the state and listens for the pointer. The <span> it renders wraps the trigger and the
// tooltip, so the pointer can move from one to the other: give it `relative inline-flex`.
//
// Uncontrolled: <Tooltip>            Controlled: <Tooltip v-model:open="shown">
export const Tooltip = defineComponent({
    name: 'Tooltip',
    props: {
        // Controlled. `default: undefined` keeps "not given" apart from false.
        open: { type: Boolean, default: undefined },
        // Uncontrolled starting value
        defaultOpen: Boolean,
        // Hover time before showing, in ms. Keyboard focus shows at once
        openDelay: { type: Number, default: defaultTiming.openDelay },
        // Time to move the pointer onto the tooltip before it hides, in ms
        closeDelay: { type: Number, default: defaultTiming.closeDelay },
        // description (default): the tooltip adds to the trigger's name (aria-describedby).
        // label: the tooltip IS the name, for icon-only buttons (aria-labelledby)
        kind: { type: String as PropType<'description' | 'label'>, default: 'description' },
    },
    emits: {
        'update:open': (open: boolean) => typeof open === 'boolean',
    },
    setup(props, { slots, emit }) {
        const ownOpen = ref(props.defaultOpen)
        const isControlled = computed(() => props.open !== undefined)
        const isOpen = computed(() => (isControlled.value ? props.open! : ownOpen.value))
        // Mirrors isOpen right away, so a second call in the same tick sees the change
        let current = isOpen.value
        watch(isOpen, (value) => (current = value))

        const controller = createTooltipController(
            () => ({ openDelay: props.openDelay, closeDelay: props.closeDelay }),
            () => current,
            (next) => {
                current = next
                if (!isControlled.value) ownOpen.value = next
                emit('update:open', next)
            },
        )

        provide(
            TooltipKey,
            reactive({
                open: isOpen,
                contentId: useId(),
                kind: toRef(props, 'kind'),
                controller: markRaw(controller),
            }),
        )

        // Escape hides it while it shows (WCAG 1.4.13: dismissible), without moving focus.
        // Started once mounted, so nothing touches `document` on the server
        let stopEscape: (() => void) | null = null
        onMounted(() => {
            watch(
                isOpen,
                (open) => {
                    stopEscape?.()
                    stopEscape = open ? onEscape(controller.escape) : null
                },
                { immediate: true },
            )
        })
        onBeforeUnmount(() => {
            stopEscape?.()
            controller.destroy()
        })

        return () =>
            h(
                'span',
                {
                    'data-open': isOpen.value ? '' : undefined,
                    onPointerenter: (event: PointerEvent) => controller.pointerEnter(event.pointerType),
                    onPointerleave: () => controller.pointerLeave(),
                },
                slots.default?.(),
            )
    },
})

// The button the tooltip is about. It's described (or named) by the tooltip even while hidden,
// so screen readers get the text without hovering. Attributes and listeners go to the <button>.
export const TooltipTrigger = defineComponent({
    name: 'TooltipTrigger',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const tooltip = useTooltip()

        return () => {
            const { onFocus, onBlur, ...rest } = attrs
            return h(
                'button',
                {
                    type: 'button',
                    ...rest,
                    'aria-describedby': tooltip.kind === 'description' ? tooltip.contentId : rest['aria-describedby'],
                    'aria-labelledby': tooltip.kind === 'label' ? tooltip.contentId : rest['aria-labelledby'],
                    onFocus: (event: FocusEvent) => {
                        callHandler(onFocus, event)
                        tooltip.controller.focus(isFocusVisible(event.currentTarget as Element))
                    },
                    onBlur: (event: FocusEvent) => {
                        callHandler(onBlur, event)
                        tooltip.controller.blur()
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// The tooltip text. Keep it short and non-interactive: nothing in it can be reached with Tab.
// For links or buttons, use a Popover.
export const TooltipContent = defineComponent({
    name: 'TooltipContent',
    setup(_, { slots }) {
        const tooltip = useTooltip()
        return () => h('span', { id: tooltip.contentId, role: 'tooltip', hidden: !tooltip.open }, slots.default?.())
    },
})
