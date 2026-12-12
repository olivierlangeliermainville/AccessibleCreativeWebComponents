import {
    computed,
    defineComponent,
    h,
    inject,
    markRaw,
    onBeforeUnmount,
    onMounted,
    onUpdated,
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
    enabled,
    idPart,
    nextTab,
    ownTabs,
    type TabsActivation,
    type TabsOrientation,
} from '../../components/Tabs/keyboard'
import { callHandler } from '../shared'

export type { TabsActivation, TabsOrientation }

type TabsContext = {
    selected: string | undefined
    select: (value: string) => void
    orientation: TabsOrientation
    activation: TabsActivation
    tabId: (value: string) => string
    panelId: (value: string) => string
    // Each Tab's element and value, so the root can find the first tab when nothing is chosen
    tabs: Map<HTMLElement, string>
    setList: (el: HTMLElement | null) => void
    list: HTMLElement | null
}

const TabsKey: InjectionKey<TabsContext> = Symbol('Tabs')

function useTabs() {
    const context = inject(TabsKey, null)
    if (!context) throw new Error('Tabs parts must be used inside <Tabs>')
    return context
}

// Uncontrolled: <Tabs default-value="a">
// Controlled:   <Tabs v-model:value="tab">
export const Tabs = defineComponent({
    name: 'Tabs',
    props: {
        // Controlled. `default: undefined` keeps "not given" apart from an empty string.
        value: { type: String, default: undefined },
        // Uncontrolled starting tab. Without it, the first enabled tab is chosen once mounted
        defaultValue: String,
        orientation: { type: String as PropType<TabsOrientation>, default: 'horizontal' },
        // automatic: arrow keys also choose the tab. manual: arrow keys move focus, Enter or Space chooses
        activation: { type: String as PropType<TabsActivation>, default: 'automatic' },
    },
    emits: {
        'update:value': (value: string) => typeof value === 'string',
    },
    setup(props, { slots, emit }) {
        const ownValue = ref(props.defaultValue)
        const isControlled = computed(() => props.value !== undefined)
        const selected = computed(() => (isControlled.value ? props.value : ownValue.value))

        const baseId = useId()
        const tabs = new Map<HTMLElement, string>()
        const list = ref<HTMLElement | null>(null)

        const select = (next: string) => {
            if (next === selected.value) return
            if (!isControlled.value) ownValue.value = next
            emit('update:value', next)
        }

        provide(
            TabsKey,
            reactive({
                selected,
                select,
                orientation: toRef(props, 'orientation'),
                activation: toRef(props, 'activation'),
                tabId: (v: string) => `${baseId}-tab-${idPart(v)}`,
                panelId: (v: string) => `${baseId}-panel-${idPart(v)}`,
                tabs: markRaw(tabs),
                setList: (el: HTMLElement | null) => {
                    list.value = el
                },
                list,
            }),
        )

        // Nothing chosen: pick the first enabled tab, in the order they appear on the page
        const chooseFirst = () => {
            if (selected.value !== undefined || !list.value) return
            const first = ownTabs(list.value).find(enabled)
            const firstValue = first && tabs.get(first)
            if (firstValue !== undefined) select(firstValue)
        }
        onMounted(chooseFirst)
        onUpdated(chooseFirst)

        return () => h('div', slots.default?.())
    },
})

// The row (or column) of tabs. Give it an aria-label or aria-labelledby.
export const TabsList = defineComponent({
    name: 'TabsList',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const tabs = useTabs()

        return () => {
            const { onKeydown, ...rest } = attrs
            return h(
                'div',
                {
                    ...rest,
                    ref: (el: unknown) => tabs.setList(el as HTMLElement | null),
                    role: 'tablist',
                    'aria-orientation': tabs.orientation,
                    onKeydown: (event: KeyboardEvent) => {
                        callHandler(onKeydown, event)
                        if (event.defaultPrevented || !tabs.list) return

                        const current = (event.target as HTMLElement).closest<HTMLElement>('[role="tab"]')
                        if (!current) return

                        const next = nextTab(tabs.list, current, event.key, tabs.orientation)
                        if (!next) return

                        event.preventDefault()
                        next.focus()
                        // Same as clicking it: your @click runs, and preventDefault there still cancels
                        if (tabs.activation === 'automatic') next.click()
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// One tab. Only the chosen one is in the tab order; arrow keys reach the others.
// Attributes and listeners go to the <button>.
export const TabsTab = defineComponent({
    name: 'TabsTab',
    inheritAttrs: false,
    props: {
        value: { type: String, required: true },
    },
    setup(props, { slots, attrs }) {
        const tabs = useTabs()
        const el = ref<HTMLElement | null>(null)

        // Register in the root's map. Children mount before the root, so it sees every tab
        onMounted(() => {
            if (el.value) tabs.tabs.set(el.value, props.value)
        })
        watch(
            () => props.value,
            (value) => {
                if (el.value) tabs.tabs.set(el.value, value)
            },
        )
        onBeforeUnmount(() => {
            if (el.value) tabs.tabs.delete(el.value)
        })

        return () => {
            const { onClick, ...rest } = attrs
            const isSelected = tabs.selected === props.value
            return h(
                'button',
                {
                    ...rest,
                    ref: el,
                    type: 'button',
                    role: 'tab',
                    id: tabs.tabId(props.value),
                    'aria-selected': isSelected ? 'true' : 'false',
                    'aria-controls': tabs.panelId(props.value),
                    // Before a tab is chosen (server render), every tab stays reachable
                    tabindex: tabs.selected === undefined || isSelected ? 0 : -1,
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to keep the current tab
                        if (event.defaultPrevented) return
                        tabs.select(props.value)
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// The content for one tab. Hidden panels stay in the DOM, so their state is kept.
export const TabsPanel = defineComponent({
    name: 'TabsPanel',
    inheritAttrs: false,
    props: {
        value: { type: String, required: true },
    },
    setup(props, { slots, attrs }) {
        const tabs = useTabs()

        return () =>
            h(
                'div',
                {
                    // Focusable, so keyboard users reach panels with no focusable content. Override with tabindex="-1"
                    tabindex: 0,
                    ...attrs,
                    id: tabs.panelId(props.value),
                    role: 'tabpanel',
                    'aria-labelledby': tabs.tabId(props.value),
                    hidden: tabs.selected !== props.value,
                },
                slots.default?.(),
            )
    },
})
