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
    type InjectionKey,
    type PropType,
} from 'vue'
import { createTypeahead } from '../../components/Menu/dom'
import { isDisabled, isExpandable, itemFrom, itemText, treeKeyAction, valueOf, visibleItems, warnIfUnnamed } from '../../components/TreeView/dom'
import { callHandler } from '../shared'

type TreeContext = {
    selected: string | null
    expanded: string[]
    // The item with the tab stop
    activeValue: string | null
    // The item with focus, and whether it came from the keyboard
    focusedValue: string | null
    focusVisible: boolean
}

const TreeKey: InjectionKey<TreeContext> = Symbol('TreeView')

type ItemContext = {
    value: string
    level: number
    labelId: string
    expanded: boolean
    selected: boolean
    focused: boolean
    focusVisible: boolean
    disabled: boolean
    hasLabel: boolean
    hasGroup: boolean
}

const ItemKey: InjectionKey<ItemContext> = Symbol('TreeViewItem')

function useItem(part: string) {
    const context = inject(ItemKey, null)
    if (!context) throw new Error(`TreeView.${part} must be used inside <TreeView.Item>`)
    return context
}

const matchesFocusVisible = (el: Element) => {
    try {
        return el.matches(':focus-visible')
    } catch {
        return true
    }
}

// A hierarchy to browse (files, a table of contents). One tab stop; arrows move, Right opens or
// goes into an item, Left closes or goes up, Home/End jump, letters jump, * opens every sibling.
// Enter and Space choose; Enter and a click also open or close an item with children.
//
// v-model:selected for the chosen item, v-model:expanded for the open ones (both optional)
export const TreeView = defineComponent({
    name: 'TreeView',
    inheritAttrs: false,
    props: {
        // `default: undefined` keeps "not given" apart from null
        selected: { type: String as PropType<string | null>, default: undefined },
        defaultSelected: { type: String as PropType<string | null>, default: null },
        expanded: { type: Array as PropType<string[]>, default: undefined },
        defaultExpanded: { type: Array as PropType<string[]>, default: () => [] },
    },
    emits: {
        'update:selected': (value: string) => typeof value === 'string',
        'update:expanded': (values: string[]) => Array.isArray(values),
    },
    setup(props, { slots, attrs, emit }) {
        const ownSelected = ref(props.defaultSelected)
        const ownExpanded = ref([...props.defaultExpanded])
        const activeValue = ref<string | null>(null)
        const focused = ref<{ value: string; visible: boolean } | null>(null)
        const currentSelected = computed(() => (props.selected !== undefined ? props.selected : ownSelected.value))
        const currentExpanded = computed(() => (props.expanded !== undefined ? props.expanded : ownExpanded.value))
        const tree = ref<HTMLElement | null>(null)
        const typeahead = createTypeahead(500, itemText)

        provide(
            TreeKey,
            reactive({
                selected: currentSelected,
                expanded: currentExpanded,
                activeValue,
                focusedValue: computed(() => focused.value?.value ?? null),
                focusVisible: computed(() => focused.value?.visible ?? false),
            }),
        )

        const select = (value: string) => {
            if (value === currentSelected.value) return
            if (props.selected === undefined) ownSelected.value = value
            emit('update:selected', value)
        }
        const setExpanded = (values: string[], open: boolean) => {
            const current = currentExpanded.value
            const next = open ? [...current, ...values.filter((v) => !current.includes(v))] : current.filter((v) => !values.includes(v))
            if (next.length === current.length) return
            if (props.expanded === undefined) ownExpanded.value = next
            emit('update:expanded', next)
        }
        const activate = (item: HTMLElement, toggle: boolean) => {
            const value = valueOf(item)
            if (value === null || isDisabled(item)) return
            select(value)
            if (toggle && isExpandable(item)) setExpanded([value], !currentExpanded.value.includes(value))
        }

        // The tab stop starts on the chosen item when it can be seen, else on the first item
        onMounted(() => {
            warnIfUnnamed(tree.value)
            if (!tree.value) return
            const items = visibleItems(tree.value)
            const start = items.find((item) => valueOf(item) === currentSelected.value) ?? items[0]
            if (start && activeValue.value === null) activeValue.value = valueOf(start)
        })

        return () => {
            const { onKeydown, onClick, onFocusin, onFocusout, ...rest } = attrs
            return h(
                'div',
                {
                    ...rest,
                    ref: tree,
                    role: 'tree',
                    onKeydown: (event: KeyboardEvent) => {
                        callHandler(onKeydown, event)
                        const root = event.currentTarget as HTMLElement
                        const item = itemFrom(event.target, root)
                        if (event.defaultPrevented || !item) return
                        const action = treeKeyAction(event.key, item, root)
                        if (!action) {
                            // A printable character: jump to the next item starting with it
                            if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
                                event.preventDefault()
                                typeahead.find(event.key, visibleItems(root), item)?.focus()
                            }
                            return
                        }
                        event.preventDefault()
                        if (action.type === 'focus') action.item.focus()
                        else if (action.type === 'expand' || action.type === 'collapse') setExpanded([valueOf(action.item)!], action.type === 'expand')
                        else if (action.type === 'expandSiblings') setExpanded(action.items.map((i) => valueOf(i)!), true)
                        else activate(action.item, action.toggle)
                    },
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        const item = itemFrom(event.target, event.currentTarget as HTMLElement)
                        // preventDefault in an item's @click keeps it from being chosen or toggled
                        if (event.defaultPrevented || !item) return
                        item.focus()
                        activate(item, true)
                    },
                    onFocusin: (event: FocusEvent) => {
                        callHandler(onFocusin, event)
                        const item = itemFrom(event.target, event.currentTarget as HTMLElement)
                        const value = valueOf(item)
                        if (!item || value === null) return
                        activeValue.value = value
                        focused.value = { value, visible: matchesFocusVisible(item) }
                    },
                    onFocusout: (event: FocusEvent) => {
                        callHandler(onFocusout, event)
                        if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) focused.value = null
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// One node. Put a TreeView.ItemLabel and, for a node with children, a TreeView.Group inside.
// A leaf can hold its text directly.
export const TreeViewItem = defineComponent({
    name: 'TreeViewItem',
    props: {
        value: { type: String, required: true },
        // Can be focused but not chosen
        disabled: Boolean,
        // What typeahead matches, when the label isn't plain text
        textValue: { type: String, default: undefined },
    },
    setup(props, { slots }) {
        const tree = inject(TreeKey, null)
        if (!tree) throw new Error('TreeView.Item must be used inside <TreeView>')
        const parent = inject(ItemKey, null)
        const level = (parent?.level ?? 0) + 1

        const item = reactive({
            value: computed(() => props.value),
            level,
            labelId: useId(),
            hasLabel: false,
            hasGroup: false,
            expanded: computed((): boolean => item.hasGroup && tree.expanded.includes(props.value)),
            selected: computed(() => tree.selected === props.value),
            focused: computed(() => tree.focusedValue === props.value),
            focusVisible: computed(() => tree.focusedValue === props.value && tree.focusVisible),
            disabled: computed(() => props.disabled),
        }) as ItemContext
        provide(ItemKey, item)

        return () =>
            h(
                'div',
                {
                    role: 'treeitem',
                    tabindex: tree.activeValue === props.value ? 0 : -1,
                    'aria-labelledby': item.hasLabel ? item.labelId : undefined,
                    'aria-level': level,
                    'aria-expanded': item.hasGroup ? String(tree.expanded.includes(props.value)) : undefined,
                    'aria-selected': item.selected ? 'true' : undefined,
                    'aria-disabled': props.disabled ? 'true' : undefined,
                    'data-value': props.value,
                    'data-text-value': props.textValue,
                    'data-expanded': item.expanded ? '' : undefined,
                    'data-selected': item.selected ? '' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                    style: { '--tree-level': level },
                },
                slots.default?.(),
            )
    },
})

// The item's visible row and its name. Gets the item's state as data attributes (data-focused,
// data-focus-visible, data-selected, data-expanded, data-disabled), because the item element also
// wraps its children: style the row here, indented with var(--tree-level)
export const TreeViewItemLabel = defineComponent({
    name: 'TreeViewItemLabel',
    setup(_, { slots }) {
        const item = useItem('ItemLabel')
        onMounted(() => (item.hasLabel = true))
        onBeforeUnmount(() => (item.hasLabel = false))
        return () =>
            h(
                'span',
                {
                    id: item.labelId,
                    'data-focused': item.focused ? '' : undefined,
                    'data-focus-visible': item.focusVisible ? '' : undefined,
                    'data-selected': item.selected ? '' : undefined,
                    'data-expanded': item.expanded ? '' : undefined,
                    'data-disabled': item.disabled ? '' : undefined,
                },
                slots.default?.(),
            )
    },
})

// The children of an item. Hidden while the item is closed, but kept in the page
export const TreeViewGroup = defineComponent({
    name: 'TreeViewGroup',
    setup(_, { slots }) {
        const item = useItem('Group')
        // The item only knows it has children once this runs, so aria-expanded appears after mount
        item.hasGroup = true
        onBeforeUnmount(() => (item.hasGroup = false))
        return () => h('div', { role: 'group', hidden: !item.expanded }, slots.default?.())
    },
})
