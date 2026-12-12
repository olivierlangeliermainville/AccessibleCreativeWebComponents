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
import { focusInitial, isOnBackdrop, lockScroll, restoreFocus, warnIfUnnamed } from '../../components/Dialog/dom'
import { callHandler } from '../shared'

type DialogContext = {
    open: boolean
    setOpen: (open: boolean) => void
    contentId: string
    titleId: string
    descriptionId: string
    hasTitle: boolean
    hasDescription: boolean
    setHasTitle: (has: boolean) => void
    setHasDescription: (has: boolean) => void
    trigger: HTMLElement | null
    setTrigger: (el: HTMLElement | null) => void
}

const DialogKey: InjectionKey<DialogContext> = Symbol('Dialog')

function useDialog() {
    const context = inject(DialogKey, null)
    if (!context) throw new Error('Dialog parts must be used inside <Dialog>')
    return context
}

// Holds the state. Renders no element of its own.
//
// Uncontrolled: <Dialog default-open>
// Controlled:   <Dialog v-model:open="open">
export const Dialog = defineComponent({
    name: 'Dialog',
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
        const hasTitle = ref(false)
        const hasDescription = ref(false)
        const trigger = ref<HTMLElement | null>(null)

        const setOpen = (next: boolean) => {
            if (next === isOpen.value) return
            if (!isControlled.value) ownOpen.value = next
            emit('update:open', next)
        }

        provide(
            DialogKey,
            reactive({
                open: isOpen,
                setOpen,
                contentId: useId(),
                titleId: useId(),
                descriptionId: useId(),
                hasTitle,
                hasDescription,
                setHasTitle: (has: boolean) => {
                    hasTitle.value = has
                },
                setHasDescription: (has: boolean) => {
                    hasDescription.value = has
                },
                trigger,
                setTrigger: (el: HTMLElement | null) => {
                    trigger.value = el
                },
            }),
        )

        return () => slots.default?.()
    },
})

// The button that opens the dialog. Focus comes back here when it closes.
// Attributes and listeners go to the <button>.
export const DialogTrigger = defineComponent({
    name: 'DialogTrigger',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const dialog = useDialog()

        return () => {
            const { onClick, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    ref: (el: unknown) => dialog.setTrigger(el as HTMLElement | null),
                    type: 'button',
                    'aria-haspopup': 'dialog',
                    'aria-expanded': dialog.open ? 'true' : 'false',
                    'aria-controls': dialog.contentId,
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to keep it closed
                        if (event.defaultPrevented) return
                        dialog.setOpen(true)
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// The dialog itself: a native <dialog> opened with showModal(), so the rest of the page is inert
// and the dialog sits above everything without a Teleport. Style the backdrop with ::backdrop.
export const DialogContent = defineComponent({
    name: 'DialogContent',
    inheritAttrs: false,
    props: {
        // Escape closes the dialog. preventDefault in @cancel also keeps it open
        closeOnEscape: { type: Boolean, default: true },
        // A click on the backdrop closes the dialog. Defaults to false for role="alertdialog"
        closeOnBackdropClick: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    },
    setup(props, { slots, attrs }) {
        const dialog = useDialog()
        const el = ref<HTMLDialogElement | null>(null)
        let pressedOnBackdrop = false
        let cleanup: (() => void) | null = null

        const show = () => {
            const node = el.value
            if (!node || cleanup) return
            const previous = document.activeElement
            if (!node.open) node.showModal()
            const unlock = lockScroll()
            focusInitial(node)
            warnIfUnnamed(node, dialog.titleId)
            cleanup = () => {
                cleanup = null
                unlock()
                if (node.open) node.close()
                restoreFocus(previous, dialog.trigger)
            }
        }

        // Watchers that touch the DOM start once mounted, so nothing runs on the server
        onMounted(() => {
            watch(
                () => dialog.open,
                (open) => (open ? show() : cleanup?.()),
                { immediate: true, flush: 'post' },
            )
        })
        onBeforeUnmount(() => cleanup?.())

        return () => {
            const { onCancel, onClose, onPointerdown, onClick, ...rest } = attrs
            const backdropCloses = props.closeOnBackdropClick ?? rest.role !== 'alertdialog'
            return h(
                'dialog',
                {
                    ...rest,
                    ref: el,
                    id: dialog.contentId,
                    'aria-labelledby': rest['aria-labelledby'] ?? (dialog.hasTitle ? dialog.titleId : undefined),
                    'aria-describedby': rest['aria-describedby'] ?? (dialog.hasDescription ? dialog.descriptionId : undefined),
                    onCancel: (event: Event) => {
                        callHandler(onCancel, event)
                        // Escape: we close through state instead, so v-model stays in charge
                        const keepOpen = event.defaultPrevented || !props.closeOnEscape
                        event.preventDefault()
                        if (!keepOpen) dialog.setOpen(false)
                    },
                    onClose: (event: Event) => {
                        callHandler(onClose, event)
                        // Closed some other way (a <form method="dialog">, the browser): bring state along
                        dialog.setOpen(false)
                    },
                    onPointerdown: (event: PointerEvent) => {
                        callHandler(onPointerdown, event)
                        pressedOnBackdrop = !!el.value && isOnBackdrop(el.value, event)
                    },
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Both the press and the release must be on the backdrop, so dragging a text
                        // selection out of the dialog doesn't close it
                        const onBackdrop = pressedOnBackdrop && !!el.value && isOnBackdrop(el.value, event)
                        pressedOnBackdrop = false
                        if (onBackdrop && backdropCloses && !event.defaultPrevented) dialog.setOpen(false)
                    },
                },
                slots.default?.(),
            )
        }
    },
})

export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

// Names the dialog (aria-labelledby). A heading, h2 by default.
export const DialogTitle = defineComponent({
    name: 'DialogTitle',
    props: {
        headingTag: { type: String as PropType<HeadingTag>, default: 'h2' },
    },
    setup(props, { slots }) {
        const dialog = useDialog()
        dialog.setHasTitle(true)
        onBeforeUnmount(() => dialog.setHasTitle(false))
        return () => h(props.headingTag, { id: dialog.titleId }, slots.default?.())
    },
})

// Describes the dialog (aria-describedby). Keep it short: screen readers read it on open.
export const DialogDescription = defineComponent({
    name: 'DialogDescription',
    setup(_, { slots }) {
        const dialog = useDialog()
        dialog.setHasDescription(true)
        onBeforeUnmount(() => dialog.setHasDescription(false))
        return () => h('div', { id: dialog.descriptionId }, slots.default?.())
    },
})

// A button that closes the dialog. Use as many as you like (✕, Cancel, Done).
// Attributes and listeners go to the <button>.
export const DialogClose = defineComponent({
    name: 'DialogClose',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const dialog = useDialog()

        return () => {
            const { onClick, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    type: 'button',
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to keep it open (unsaved changes…)
                        if (event.defaultPrevented) return
                        dialog.setOpen(false)
                    },
                },
                slots.default?.(),
            )
        }
    },
})
