import {
    computed,
    defineComponent,
    h,
    inject,
    markRaw,
    nextTick,
    onBeforeUnmount,
    onMounted,
    onUpdated,
    provide,
    reactive,
    ref,
    toRef,
    watch,
    type InjectionKey,
    type PropType,
    type SlotsType,
} from 'vue'
import { ToggleButton } from '../Button/ToggleButton'
import type { ButtonExposed, ButtonState } from '../Button/Button'
import { enabled, rovingTarget, type Orientation } from '../../components/Helpers/roving'
import {
    fromList,
    ITEM_ATTR,
    nextList,
    ownGroupItems,
    pickTabStop,
    ROOT_ATTR,
    toList,
    type ToggleGroupType,
} from '../../components/ToggleGroup/logic'
import { callHandler } from '../shared'

export type { ToggleGroupType }
export type ToggleGroupOrientation = Orientation

type ToggleGroupContext = {
    pressed: string[]
    toggle: (value: string, pressed: boolean) => void
    disabled: boolean
    tabStop: string | null
    setTabStop: (value: string) => void
    // Each item's element and value, for the tab stop
    items: Map<HTMLElement, string>
    // Items call this when they mount, change or leave, so the tab stop stays on a real item
    refresh: () => void
}

const ToggleGroupKey: InjectionKey<ToggleGroupContext> = Symbol('ToggleGroup')

function useToggleGroup() {
    const context = inject(ToggleGroupKey, null)
    if (!context) throw new Error('ToggleGroup.Item must be used inside <ToggleGroup>')
    return context
}

// A row of toggle buttons that works as one control: Tab reaches it once, arrow keys move inside.
// Give it a name with aria-label or aria-labelledby.
//
// Single:   <ToggleGroup type="single" v-model:value="align">     (a string, or null)
// Multiple: <ToggleGroup type="multiple" v-model:value="marks">   (an array)
export const ToggleGroup = defineComponent({
    name: 'ToggleGroup',
    props: {
        type: { type: String as PropType<ToggleGroupType>, required: true },
        // Controlled. `default: undefined` keeps "not given" apart from null (nothing pressed)
        value: { type: [String, Array] as PropType<string | string[] | null>, default: undefined },
        // Uncontrolled starting value
        defaultValue: { type: [String, Array] as PropType<string | string[] | null>, default: undefined },
        // Single only. false: pressing the pressed item does nothing, so one is always pressed
        allowEmpty: { type: Boolean, default: true },
        // Arrow keys to use: Left/Right or Up/Down
        orientation: { type: String as PropType<ToggleGroupOrientation>, default: 'horizontal' },
        // Wrap from the last item to the first with the arrow keys
        loop: { type: Boolean, default: true },
        // Disables every item
        disabled: Boolean,
    },
    emits: {
        'update:value': (value: string | string[] | null) => value === null || typeof value === 'string' || Array.isArray(value),
    },
    setup(props, { slots, emit }) {
        const ownList = ref(toList(props.defaultValue))
        const isControlled = computed(() => props.value !== undefined)
        const pressed = computed(() => (isControlled.value ? toList(props.value) : ownList.value))

        const root = ref<HTMLElement | null>(null)
        const items = new Map<HTMLElement, string>()
        const tabStop = ref<string | null>(null)

        const toggle = (item: string, isPressed: boolean) => {
            const next = nextList(props.type, pressed.value, item, isPressed, props.allowEmpty)
            if (!next) return
            if (!isControlled.value) ownList.value = next
            emit('update:value', fromList(props.type, next))
        }

        // Items mount before the root. Waiting for the root means every item is registered,
        // so the first item to mount can't claim the tab stop early.
        let mounted = false
        const refresh = () => {
            if (!mounted || !root.value) return
            tabStop.value = pickTabStop(root.value, (el) => items.get(el), pressed.value, tabStop.value)
        }
        onMounted(() => {
            mounted = true
            refresh()
        })
        onUpdated(refresh)
        watch(pressed, () => nextTick(refresh))

        provide(
            ToggleGroupKey,
            reactive({
                pressed,
                toggle,
                disabled: toRef(props, 'disabled'),
                tabStop,
                setTabStop: (value: string) => {
                    tabStop.value = value
                },
                items: markRaw(items),
                refresh,
            }),
        )

        const onKeydown = (event: KeyboardEvent) => {
            if (event.defaultPrevented || !root.value) return
            const current = (event.target as HTMLElement).closest<HTMLElement>(`[${ITEM_ATTR}]`)
            if (!current) return
            const target = rovingTarget(
                ownGroupItems(root.value).filter(enabled),
                current,
                event.key,
                props.orientation,
                root.value,
                props.loop,
            )
            if (!target) return
            event.preventDefault()
            // Focus only: Space or Enter presses, so arrowing through never changes formatting by accident
            target.focus()
        }

        // Your own @keydown is merged with this one, not replaced
        return () =>
            h(
                'div',
                {
                    ref: root,
                    role: 'group',
                    [ROOT_ATTR]: '',
                    'data-orientation': props.orientation,
                    'data-disabled': props.disabled ? '' : undefined,
                    onKeydown,
                },
                slots.default?.(),
            )
    },
})

// One button in the group. Every Button prop works: loading, focusable-when-disabled, the state slot…
// Attributes and listeners go to the <button>.
export const ToggleGroupItem = defineComponent({
    name: 'ToggleGroupItem',
    inheritAttrs: false,
    props: {
        value: { type: String, required: true },
        disabled: Boolean,
    },
    slots: Object as SlotsType<{ default?: (state: ButtonState) => unknown }>,
    setup(props, { slots, attrs, expose }) {
        const group = useToggleGroup()
        const button = ref<ButtonExposed | null>(null)
        let registered: HTMLElement | null = null

        expose({
            el: computed(() => button.value?.el ?? null),
            focus: (options?: FocusOptions) => button.value?.focus(options),
        })

        // Tell the group which value this element holds, then let it re-check the tab stop
        const register = () => {
            const el = button.value?.el ?? null
            if (registered && registered !== el) group.items.delete(registered)
            if (el) group.items.set(el, props.value)
            registered = el
            group.refresh()
        }
        onMounted(register)
        onUpdated(register)
        onBeforeUnmount(() => {
            if (registered) group.items.delete(registered)
            nextTick(group.refresh)
        })

        return () => {
            const { onFocus, ...rest } = attrs
            return h(
                ToggleButton,
                {
                    ...rest,
                    ref: button,
                    [ITEM_ATTR]: '',
                    disabled: group.disabled || props.disabled,
                    pressed: group.pressed.includes(props.value),
                    'onUpdate:pressed': (next: boolean) => group.toggle(props.value, next),
                    // Before mount (server render) every item is reachable; after, only the tab stop
                    tabindex: group.tabStop === null || group.tabStop === props.value ? 0 : -1,
                    onFocus: (event: FocusEvent) => {
                        callHandler(onFocus, event)
                        group.setTabStop(props.value)
                    },
                },
                slots,
            )
        }
    },
})
