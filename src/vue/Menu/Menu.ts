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
    type SlotsType,
} from 'vue'
import {
    contains,
    createTypeahead,
    focusItem,
    menuKeydown,
    onPressOutside,
    triggerKeyTarget,
    type FocusTarget,
} from '../../components/Menu/dom'
import { callHandler } from '../shared'

type MenuContext = {
    open: boolean
    // Opens and says where focus lands, or closes and says whether focus goes back to the trigger
    show: (focus: FocusTarget) => void
    close: (returnFocus: boolean) => void
    focusOnOpen: FocusTarget
    trigger: HTMLElement | null
    content: HTMLElement | null
    setTrigger: (el: HTMLElement | null) => void
    setContent: (el: HTMLElement | null) => void
    triggerId: string
    contentId: string
}

const MenuKey: InjectionKey<MenuContext> = Symbol('Menu')

function useMenu() {
    const context = inject(MenuKey, null)
    if (!context) throw new Error('Menu parts must be used inside <Menu>')
    return context
}

// Holds the state. The <div> it renders is there to position the menu against: give it
// `relative` and the content `absolute`. data-open is set while the menu is open.
//
// Uncontrolled: <Menu default-open>
// Controlled:   <Menu v-model:open="open">
export const Menu = defineComponent({
    name: 'Menu',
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
        const focusOnOpen = ref<FocusTarget>('first')

        const setOpen = (next: boolean) => {
            if (next === isOpen.value) return
            if (!isControlled.value) ownOpen.value = next
            emit('update:open', next)
        }

        provide(
            MenuKey,
            reactive({
                open: isOpen,
                show: (focus: FocusTarget) => {
                    focusOnOpen.value = focus
                    setOpen(true)
                },
                close: (returnFocus: boolean) => {
                    setOpen(false)
                    if (returnFocus) trigger.value?.focus()
                },
                focusOnOpen,
                trigger,
                content,
                setTrigger: (el: HTMLElement | null) => {
                    trigger.value = el
                },
                setContent: (el: HTMLElement | null) => {
                    content.value = el
                },
                triggerId: useId(),
                contentId: useId(),
            }),
        )

        return () => h('div', { 'data-open': isOpen.value ? '' : undefined }, slots.default?.())
    },
})

// The button that opens the menu. Attributes and listeners go to the <button>.
export const MenuTrigger = defineComponent({
    name: 'MenuTrigger',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const menu = useMenu()

        return () => {
            const { onClick, onKeydown, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    ref: (el: unknown) => menu.setTrigger(el as HTMLElement | null),
                    id: menu.triggerId,
                    type: 'button',
                    'aria-haspopup': 'menu',
                    'aria-expanded': menu.open ? 'true' : 'false',
                    'aria-controls': menu.open ? menu.contentId : undefined,
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to keep it from opening
                        if (event.defaultPrevented) return
                        if (menu.open) menu.close(false)
                        else menu.show('first')
                    },
                    onKeydown: (event: KeyboardEvent) => {
                        callHandler(onKeydown, event)
                        if (event.defaultPrevented) return
                        const target = triggerKeyTarget(event.key)
                        if (!target) return
                        event.preventDefault()
                        menu.show(target)
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// The menu itself. Hidden while closed, and named by the trigger unless you give it aria-label.
export const MenuContent = defineComponent({
    name: 'MenuContent',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const menu = useMenu()
        const typeahead = createTypeahead()
        let stop: (() => void) | null = null

        const teardown = () => {
            stop?.()
            stop = null
            typeahead.reset()
        }

        // Watchers that touch the DOM start once mounted, so nothing runs on the server
        onMounted(() => {
            watch(
                () => menu.open,
                (open) => {
                    teardown()
                    if (!open || !menu.content) return
                    focusItem(menu.content, menu.focusOnOpen)
                    stop = onPressOutside(() => [menu.content, menu.trigger], () => menu.close(false))
                },
                { immediate: true, flush: 'post' },
            )
        })
        onBeforeUnmount(teardown)

        return () => {
            const { onKeydown, onFocusout, ...rest } = attrs
            return h(
                'div',
                {
                    'aria-labelledby': rest['aria-label'] ? undefined : menu.triggerId,
                    ...rest,
                    ref: (el: unknown) => menu.setContent(el as HTMLElement | null),
                    id: menu.contentId,
                    role: 'menu',
                    tabindex: -1,
                    hidden: !menu.open,
                    onKeydown: (event: KeyboardEvent) => {
                        callHandler(onKeydown, event)
                        if (event.defaultPrevented || !menu.content) return
                        menuKeydown(event, menu.content, typeahead, menu.close)
                    },
                    onFocusout: (event: FocusEvent) => {
                        callHandler(onFocusout, event)
                        // Focus moved somewhere else on the page (not a click on empty space in the menu)
                        if (event.relatedTarget && !contains(event.relatedTarget, menu.content, menu.trigger)) menu.close(false)
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// Shared by every kind of item: focus on hover, activation, and closing afterwards
function useItem(
    menu: MenuContext,
    isDisabled: () => boolean,
    emitSelect: (event: Event) => void,
) {
    const activate = (event: MouseEvent, before?: () => void) => {
        if (isDisabled()) {
            // Also stops a link from navigating
            event.preventDefault()
            return
        }
        before?.()
        const select = new Event('menuselect', { cancelable: true })
        emitSelect(select)
        if (!select.defaultPrevented) menu.close(true)
    }

    const hoverFocus = (event: PointerEvent) => {
        // Pointer and keyboard share one position, so arrows continue from the hovered item
        const el = event.currentTarget as HTMLElement
        if (!isDisabled() && document.activeElement !== el) el.focus()
    }

    return { activate, hoverFocus }
}

const itemProps = {
    disabled: Boolean,
    // What typeahead matches, when the visible text isn't plain (icons, shortcuts)
    textValue: String,
}

// One action in the menu. With href it's a link. @select runs when it's chosen;
// call preventDefault() on its event to keep the menu open.
export const MenuItem = defineComponent({
    name: 'MenuItem',
    inheritAttrs: false,
    props: {
        ...itemProps,
        // Makes the item a link (<a role="menuitem">)
        href: String,
    },
    emits: {
        select: (event: Event) => event instanceof Event,
    },
    setup(props, { slots, attrs, emit }) {
        const menu = useMenu()
        const { activate, hoverFocus } = useItem(menu, () => props.disabled, (e) => emit('select', e))

        return () => {
            const { onClick, onPointermove, ...rest } = attrs
            return h(
                props.href ? 'a' : 'div',
                {
                    ...rest,
                    href: props.href,
                    role: 'menuitem',
                    tabindex: -1,
                    'aria-disabled': props.disabled ? 'true' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                    'data-text-value': props.textValue,
                    onClick: (event: MouseEvent) => {
                        if (!props.disabled) {
                            callHandler(onClick, event)
                            // Call event.preventDefault() in your @click to cancel the item
                            if (event.defaultPrevented) return
                        }
                        activate(event)
                    },
                    onPointermove: (event: PointerEvent) => {
                        callHandler(onPointermove, event)
                        hoverFocus(event)
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// An on/off option (Show grid, Word wrap). Closes the menu like any item; preventDefault in @select keeps it open.
// The slot gets { checked }, to draw a check mark.
//
// Uncontrolled: <Menu.CheckboxItem default-checked>
// Controlled:   <Menu.CheckboxItem v-model:checked="grid">
export const MenuCheckboxItem = defineComponent({
    name: 'MenuCheckboxItem',
    inheritAttrs: false,
    props: {
        ...itemProps,
        // Controlled. `default: undefined` keeps "not given" apart from false.
        checked: { type: Boolean, default: undefined },
        // Uncontrolled starting value
        defaultChecked: Boolean,
    },
    emits: {
        select: (event: Event) => event instanceof Event,
        'update:checked': (checked: boolean) => typeof checked === 'boolean',
    },
    slots: Object as SlotsType<{ default?: (state: { checked: boolean }) => unknown }>,
    setup(props, { slots, attrs, emit }) {
        const menu = useMenu()
        const ownChecked = ref(props.defaultChecked)
        const isControlled = computed(() => props.checked !== undefined)
        const isChecked = computed(() => (isControlled.value ? props.checked! : ownChecked.value))
        const { activate, hoverFocus } = useItem(menu, () => props.disabled, (e) => emit('select', e))

        return () => {
            const { onClick, onPointermove, ...rest } = attrs
            return h(
                'div',
                {
                    ...rest,
                    role: 'menuitemcheckbox',
                    tabindex: -1,
                    'aria-checked': isChecked.value ? 'true' : 'false',
                    'aria-disabled': props.disabled ? 'true' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                    'data-checked': isChecked.value ? '' : undefined,
                    'data-text-value': props.textValue,
                    onClick: (event: MouseEvent) => {
                        if (!props.disabled) {
                            callHandler(onClick, event)
                            if (event.defaultPrevented) return
                        }
                        activate(event, () => {
                            const next = !isChecked.value
                            if (!isControlled.value) ownChecked.value = next
                            emit('update:checked', next)
                        })
                    },
                    onPointermove: (event: PointerEvent) => {
                        callHandler(onPointermove, event)
                        hoverFocus(event)
                    },
                },
                slots.default?.({ checked: isChecked.value }) as never,
            )
        }
    },
})

// A line between groups of items. Not focusable.
export const MenuSeparator = defineComponent({
    name: 'MenuSeparator',
    setup() {
        return () => h('div', { role: 'separator' })
    },
})
