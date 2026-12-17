import {
    defineComponent,
    h,
    inject,
    onBeforeUnmount,
    onMounted,
    provide,
    ref,
    watch,
    type InjectionKey,
    type PropType,
} from 'vue'
import { MOUNT_DELAY, type Politeness } from '../../components/Alert/announce'
import {
    createDismiss,
    type DismissController,
    type DismissReason,
    type SwipeDirection,
} from '../../components/Alert/dismiss'
import { callHandler } from '../shared'

const DismissKey: InjectionKey<(reason?: DismissReason) => void> = Symbol('AlertDismiss')

// The alert's dismiss, for your own controls: const dismiss = useAlertDismiss(); dismiss()
export function useAlertDismiss() {
    const dismiss = inject(DismissKey, null)
    if (!dismiss) throw new Error('useAlertDismiss must be used inside an <Alert>')
    return dismiss
}

// A message screen readers read out as soon as it appears or changes, without moving focus.
// Keep it mounted and change its slot, or mount it with the message: both are announced.
export const Alert = defineComponent({
    name: 'Alert',
    props: {
        // assertive (default, role="alert") interrupts: for errors and anything urgent.
        // polite (role="status") waits: for "Saved", "3 results"
        politeness: { type: String as PropType<Politeness>, default: 'assertive' },
        // Shows the content a moment after the region mounts, so screen readers announce it.
        // Turn off for content that is there on page load (server-rendered errors): it renders at once
        delayOnMount: { type: Boolean, default: true },
        // ms before it dismisses itself. Paused while hovered, focused, dragged or the tab is hidden.
        // Only for messages that are also found elsewhere: see DECISIONS.md (WCAG 2.2.1)
        dismissAfter: Number,
        // Lets it be dragged out that way. Pair it with an AlertClose: dragging can't be the only way (WCAG 2.5.7)
        swipeDirection: String as PropType<SwipeDirection>,
        // px past which a release dismisses (default 80). A fast flick dismisses too
        swipeThreshold: Number,
    },
    emits: {
        // The exit begins: data-state="closing" is on, so CSS exit animations run
        dismissStart: (reason: DismissReason) => typeof reason === 'string',
        // The exit animations finished. The alert renders nothing from here on; unmount it
        dismiss: (reason: DismissReason) => typeof reason === 'string',
    },
    setup(props, { slots, emit }) {
        const ready = ref(!props.delayOnMount)
        const dismissed = ref(false)
        const el = ref<HTMLElement | null>(null)
        let timer: ReturnType<typeof setTimeout> | undefined
        let controller: DismissController | null = null

        function setup() {
            controller?.destroy()
            controller = null
            if (!ready.value || dismissed.value || !el.value) return
            controller = createDismiss(el.value, {
                dismissAfter: props.dismissAfter,
                swipeDirection: props.swipeDirection,
                swipeThreshold: props.swipeThreshold,
                onDismissStart: (reason) => emit('dismissStart', reason),
                onDismiss: (reason) => {
                    dismissed.value = true
                    controller?.destroy()
                    controller = null
                    emit('dismiss', reason)
                },
            })
        }

        provide(DismissKey, (reason = 'close') => controller?.dismiss(reason))

        onMounted(() => {
            if (!ready.value) timer = setTimeout(() => (ready.value = true), MOUNT_DELAY)
            setup()
        })
        watch(() => [ready.value, props.dismissAfter, props.swipeDirection, props.swipeThreshold], setup, {
            flush: 'post',
        })
        onBeforeUnmount(() => {
            clearTimeout(timer)
            controller?.destroy()
        })

        return () =>
            dismissed.value
                ? null
                : h(
                      'div',
                      { ref: el, role: props.politeness === 'assertive' ? 'alert' : 'status', 'aria-atomic': 'true' },
                      ready.value ? slots.default?.() : undefined,
                  )
    },
})

// A button that dismisses the alert, with its exit animation. The way to close it without dragging.
// Attributes and listeners go to the <button>.
export const AlertClose = defineComponent({
    name: 'AlertClose',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const dismiss = useAlertDismiss()

        return () => {
            const { onClick, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    type: 'button',
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to keep it
                        if (event.defaultPrevented) return
                        dismiss('close')
                    },
                },
                slots.default?.(),
            )
        }
    },
})
