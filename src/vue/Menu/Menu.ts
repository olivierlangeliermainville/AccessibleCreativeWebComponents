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
    type SlotsType,
} from 'vue'
import {
    contains,
    createTypeahead,
    focusItem,
    isOwnEvent,
    menubarItems,
    menubarMove,
    menuKeydown,
    moveInMenubar,
    onPressOutside,
    subKeys,
    triggerKeyTarget,
    type FocusTarget,
} from '../../components/Menu/dom'
import { callHandler } from '../shared'

type MenuContext = {
    open: boolean
    // Opens and says where focus lands (or moves focus there when already open)
    show: (focus: FocusTarget) => void
    // Closes this menu; focus goes back to its trigger when asked
    close: (returnFocus: boolean) => void
    // Closes this menu and every menu it's inside (an item was chosen, or Tab)
    closeAll: (returnFocus: boolean) => void
    focusOnOpen: FocusTarget
    trigger: HTMLElement | null
    content: HTMLElement | null
    setTrigger: (el: HTMLElement | null) => void
    setContent: (el: HTMLElement | null) => void
    triggerId: string
    contentId: string
    isSub: boolean
}

const MenuKey: InjectionKey<MenuContext> = Symbol('Menu')

function useMenu(part = 'Menu parts') {
    const context = inject(MenuKey, null)
    if (!context) throw new Error(`${part} must be used inside <Menu>`)
    return context
}

type MenubarContext = {
    openId: string | null
    setOpen: (triggerId: string, open: boolean) => void
    // The trigger that has the tab stop
    activeId: string | null
    setActiveId: (id: string) => void
    el: HTMLElement | null
}

const MenubarKey: InjectionKey<MenubarContext> = Symbol('Menubar')

const openProps = {
    // Controlled (ignored inside a Menubar, which opens one menu at a time). `default: undefined`
    // keeps "not given" apart from false.
    open: { type: Boolean, default: undefined },
    // Uncontrolled starting value
    defaultOpen: Boolean,
}

// State shared by Menu and Menu.Sub. A submenu inside a menubar menu keeps its own state (topLevel false)
function createMenu(
    props: { open?: boolean; defaultOpen: boolean },
    emitOpen: (open: boolean) => void,
    options: { topLevel: boolean; parent?: MenuContext },
) {
    const menubar = options.topLevel ? inject(MenubarKey, null) : null
    const ownOpen = ref(props.defaultOpen)
    const triggerId = useId()
    const isControlled = computed(() => props.open !== undefined)
    // Inside a Menubar, the bar decides which one menu is open
    const isOpen = computed(() => (menubar ? menubar.openId === triggerId : isControlled.value ? props.open! : ownOpen.value))
    const trigger = ref<HTMLElement | null>(null)
    const content = ref<HTMLElement | null>(null)
    const focusOnOpen = ref<FocusTarget>('first')

    const setOpen = (next: boolean) => {
        if (next === isOpen.value) return
        if (menubar) menubar.setOpen(triggerId, next)
        else if (!isControlled.value) ownOpen.value = next
        emitOpen(next)
    }
    const close = (returnFocus: boolean) => {
        setOpen(false)
        if (returnFocus) trigger.value?.focus()
    }

    const context = reactive({
        open: isOpen,
        show: (focus: FocusTarget) => {
            focusOnOpen.value = focus
            if (isOpen.value && content.value) focusItem(content.value, focus)
            else setOpen(true)
        },
        close,
        closeAll: (returnFocus: boolean) => {
            if (!options.parent) return close(returnFocus)
            setOpen(false)
            options.parent.closeAll(returnFocus)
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
        triggerId,
        contentId: useId(),
        isSub: !!options.parent,
    }) as MenuContext
    provide(MenuKey, context)

    return { context, isOpen, setOpen, inMenubar: !!menubar }
}

// Holds the state. The <div> it renders is there to position the menu against: give it
// `relative` and the content `absolute`. data-open is set while the menu is open.
//
// Uncontrolled: <Menu default-open>
// Controlled:   <Menu v-model:open="open">
export const Menu = defineComponent({
    name: 'Menu',
    props: openProps,
    emits: {
        'update:open': (open: boolean) => typeof open === 'boolean',
    },
    setup(props, { slots, emit }) {
        const { isOpen, inMenubar } = createMenu(props, (open) => emit('update:open', open), { topLevel: true })
        return () => h('div', { role: inMenubar ? 'none' : undefined, 'data-open': isOpen.value ? '' : undefined }, slots.default?.())
    },
})

// The button that opens the menu. Inside a Menubar it is one of the bar's items (role="menuitem").
// Attributes and listeners go to the <button>.
export const MenuTrigger = defineComponent({
    name: 'MenuTrigger',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const menu = useMenu()
        const menubar = inject(MenubarKey, null)

        return () => {
            const { onClick, onKeydown, onFocus, onPointerenter, ...rest } = attrs
            return h(
                'button',
                {
                    ...rest,
                    ref: (el: unknown) => menu.setTrigger(el as HTMLElement | null),
                    id: menu.triggerId,
                    type: 'button',
                    role: menubar ? 'menuitem' : undefined,
                    // One tab stop for the whole bar
                    tabindex: menubar ? (menubar.activeId === null || menubar.activeId === menu.triggerId ? 0 : -1) : rest.tabindex,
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
                        if (event.key === 'Escape' && menu.open) {
                            event.preventDefault()
                            menu.close(true)
                            return
                        }
                        const move = menubar?.el ? menubarMove(event.key, menubar.el) : null
                        if (move && menubar?.el) {
                            event.preventDefault()
                            moveInMenubar(menubar.el, event.currentTarget as HTMLElement, move, menubar.openId !== null)
                            return
                        }
                        const target = triggerKeyTarget(event.key)
                        if (!target) return
                        event.preventDefault()
                        menu.show(target)
                    },
                    onFocus: (event: FocusEvent) => {
                        callHandler(onFocus, event)
                        menubar?.setActiveId(menu.triggerId)
                    },
                    onPointerenter: (event: PointerEvent) => {
                        callHandler(onPointerenter, event)
                        // Once one menu of the bar is open, pointing at another opens that one instead
                        if (menubar && menubar.openId !== null && !menu.open) {
                            ;(event.currentTarget as HTMLElement).focus()
                            menu.show('none')
                        }
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// The menu itself (or a submenu's). Hidden while closed, and named by its trigger unless you give it aria-label.
export const MenuContent = defineComponent({
    name: 'MenuContent',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const menu = useMenu()
        const menubar = inject(MenubarKey, null)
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
                    // A submenu sits inside its parent's content, so the parent's listener already covers it
                    if (!menu.isSub) stop = onPressOutside(() => [menu.content, menu.trigger], () => menu.close(false))
                },
                { immediate: true, flush: 'post' },
            )
        })
        onBeforeUnmount(teardown)

        // In a top-level menu of a menubar, Left and Right move to the previous or next menu
        const moveAlongMenubar = (event: KeyboardEvent) => {
            if (menu.isSub || !menubar?.el) return false
            const move = menubarMove(event.key, menubar.el)
            if (move !== 'next' && move !== 'prev') return false
            event.preventDefault()
            moveInMenubar(menubar.el, menu.trigger, move, true)
            return true
        }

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
                        const el = menu.content
                        if (event.defaultPrevented || !el) return
                        // A key a submenu inside didn't use
                        if (!isOwnEvent(event.target, el)) {
                            moveAlongMenubar(event)
                            return
                        }
                        if (menu.isSub && event.key === subKeys(el).close) {
                            event.preventDefault()
                            menu.close(true)
                            return
                        }
                        if (moveAlongMenubar(event)) return
                        menuKeydown(event, el, typeahead, (returnFocus) => (returnFocus ? menu.close(true) : menu.closeAll(false)))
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
function useItem(menu: MenuContext, isDisabled: () => boolean, emitSelect: (event: Event) => void) {
    const activate = (event: MouseEvent, before?: () => void) => {
        if (isDisabled()) {
            // Also stops a link from navigating
            event.preventDefault()
            return
        }
        before?.()
        const select = new Event('menuselect', { cancelable: true })
        emitSelect(select)
        if (!select.defaultPrevented) menu.closeAll(true)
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

const MenuRadioKey: InjectionKey<{ value: string | null; select: (value: string) => void }> = Symbol('MenuRadioGroup')

// One choice among a few items (Sort by: Name / Date / Size). Name it with aria-label, or a
// visible heading's id in aria-labelledby, when the menu has more than one group.
//
// Uncontrolled: <Menu.RadioGroup default-value="name">
// Controlled:   <Menu.RadioGroup v-model:value="sort">
export const MenuRadioGroup = defineComponent({
    name: 'MenuRadioGroup',
    props: {
        value: { type: String as PropType<string | null>, default: undefined },
        defaultValue: { type: String as PropType<string | null>, default: null },
    },
    emits: {
        'update:value': (value: string) => typeof value === 'string',
    },
    setup(props, { slots, emit }) {
        const own = ref(props.defaultValue)
        const isControlled = computed(() => props.value !== undefined)
        provide(
            MenuRadioKey,
            reactive({
                value: computed(() => (isControlled.value ? props.value! : own.value)),
                select: (next: string) => {
                    if (!isControlled.value) own.value = next
                    emit('update:value', next)
                },
            }),
        )
        return () => h('div', { role: 'group' }, slots.default?.())
    },
})

// The slot gets { checked }, to draw a dot
export const MenuRadioItem = defineComponent({
    name: 'MenuRadioItem',
    inheritAttrs: false,
    props: {
        ...itemProps,
        value: { type: String, required: true },
    },
    emits: {
        select: (event: Event) => event instanceof Event,
    },
    slots: Object as SlotsType<{ default?: (state: { checked: boolean }) => unknown }>,
    setup(props, { slots, attrs, emit }) {
        const menu = useMenu()
        const group = inject(MenuRadioKey, null)
        if (!group) throw new Error('Menu.RadioItem must be used inside <Menu.RadioGroup>')
        const { activate, hoverFocus } = useItem(menu, () => props.disabled, (e) => emit('select', e))

        return () => {
            const { onClick, onPointermove, ...rest } = attrs
            const checked = group.value === props.value
            return h(
                'div',
                {
                    ...rest,
                    role: 'menuitemradio',
                    tabindex: -1,
                    'aria-checked': checked ? 'true' : 'false',
                    'aria-disabled': props.disabled ? 'true' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                    'data-checked': checked ? '' : undefined,
                    'data-text-value': props.textValue,
                    onClick: (event: MouseEvent) => {
                        if (!props.disabled) {
                            callHandler(onClick, event)
                            if (event.defaultPrevented) return
                        }
                        activate(event, () => group.select(props.value))
                    },
                    onPointermove: (event: PointerEvent) => {
                        callHandler(onPointermove, event)
                        hoverFocus(event)
                    },
                },
                slots.default?.({ checked }) as never,
            )
        }
    },
})

// A nested menu. Put a Menu.SubTrigger and a Menu.Content inside; the <div> it renders is there
// to position the submenu against (relative, and the content absolute at left-full).
export const MenuSub = defineComponent({
    name: 'MenuSub',
    props: openProps,
    emits: {
        'update:open': (open: boolean) => typeof open === 'boolean',
    },
    setup(props, { slots, emit }) {
        const parent = useMenu('Menu.Sub')
        const { isOpen, setOpen } = createMenu(props, (open) => emit('update:open', open), { topLevel: false, parent })
        // Closing the parent closes this one too, so it doesn't reopen already open
        watch(
            () => parent.open,
            (open) => {
                if (!open && isOpen.value) setOpen(false)
            },
        )
        return () => h('div', { role: 'none', 'data-open': isOpen.value ? '' : undefined }, slots.default?.())
    },
})

// The item that opens a submenu: click, Enter, Space or Right Arrow (Left in right-to-left pages),
// or pointing at it. Left Arrow or Escape in the submenu comes back here.
export const MenuSubTrigger = defineComponent({
    name: 'MenuSubTrigger',
    inheritAttrs: false,
    props: itemProps,
    setup(props, { slots, attrs }) {
        const sub = useMenu('Menu.SubTrigger')
        if (!sub.isSub) throw new Error('Menu.SubTrigger must be used inside <Menu.Sub>')

        return () => {
            const { onClick, onKeydown, onPointermove, onBlur, ...rest } = attrs
            return h(
                'div',
                {
                    ...rest,
                    ref: (el: unknown) => sub.setTrigger(el as HTMLElement | null),
                    id: sub.triggerId,
                    role: 'menuitem',
                    tabindex: -1,
                    'aria-haspopup': 'menu',
                    'aria-expanded': sub.open ? 'true' : 'false',
                    'aria-controls': sub.open ? sub.contentId : undefined,
                    'aria-disabled': props.disabled ? 'true' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                    'data-open': sub.open ? '' : undefined,
                    'data-text-value': props.textValue,
                    onClick: (event: MouseEvent) => {
                        if (props.disabled) return
                        callHandler(onClick, event)
                        if (!event.defaultPrevented) sub.show('first')
                    },
                    onKeydown: (event: KeyboardEvent) => {
                        callHandler(onKeydown, event)
                        if (event.defaultPrevented || props.disabled) return
                        if (event.key === subKeys(event.currentTarget as HTMLElement).open) {
                            event.preventDefault()
                            sub.show('first')
                        }
                    },
                    onPointermove: (event: PointerEvent) => {
                        callHandler(onPointermove, event)
                        if (props.disabled) return
                        const el = event.currentTarget as HTMLElement
                        if (document.activeElement !== el) el.focus()
                        if (!sub.open) sub.show('none')
                    },
                    onBlur: (event: FocusEvent) => {
                        callHandler(onBlur, event)
                        // Moving on to another item of the parent menu closes the submenu
                        if (sub.open && !contains(event.relatedTarget, sub.content)) sub.close(false)
                    },
                },
                slots.default?.(),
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

// A row of menus (File, Edit, View), as in desktop apps. Put Menu components inside: their
// triggers become the bar's items, with one tab stop and Left/Right between them. Name it with aria-label.
export const Menubar = defineComponent({
    name: 'Menubar',
    setup(_, { slots }) {
        const el = ref<HTMLElement | null>(null)
        const context = reactive({
            openId: null as string | null,
            setOpen: (triggerId: string, open: boolean) => {
                if (open) context.openId = triggerId
                else if (context.openId === triggerId) context.openId = null
            },
            activeId: null as string | null,
            setActiveId: (id: string) => {
                context.activeId = id
            },
            el,
        }) as MenubarContext
        provide(MenubarKey, context)

        // The first item takes the tab stop until another gets focus
        onMounted(() => {
            if (context.activeId === null && el.value) context.activeId = menubarItems(el.value)[0]?.id ?? null
        })

        return () => h('div', { ref: el, role: 'menubar' }, slots.default?.())
    },
})
