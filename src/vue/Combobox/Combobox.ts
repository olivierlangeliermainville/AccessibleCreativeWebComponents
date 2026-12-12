import {
    computed,
    defineComponent,
    h,
    inject,
    nextTick,
    onBeforeUnmount,
    onMounted,
    onUpdated,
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
    defaultFilter,
    initialActive,
    inputKeyAction,
    isDev,
    moveActive,
    scrollIntoView,
    valueOf,
    type ComboboxFilter,
} from '../../components/Combobox/logic'
import { callHandler } from '../shared'

type OptionInfo = { text: string; disabled: boolean }

type ComboboxContext = {
    open: boolean
    // The list is open and has something to show
    expanded: boolean
    inputValue: string
    value: string | null
    activeId: string | null
    setActiveId: (id: string | null) => void
    inputId: string
    listboxId: string
    labelId: string
    hasLabel: boolean
    listbox: HTMLElement | null
    input: HTMLElement | null
    visibleCount: number
    isVisible: (value: string) => boolean
    register: (value: string, info: OptionInfo) => void
    unregister: (value: string) => void
    openList: (highlight: 'first' | 'last' | null) => void
    close: () => void
    type: (text: string) => void
    select: (value: string) => void
    clear: () => void
    leave: () => void
}

const ComboboxKey: InjectionKey<ComboboxContext> = Symbol('Combobox')

function useCombobox(part: string) {
    const context = inject(ComboboxKey, null)
    if (!context) throw new Error(`Combobox.${part} must be used inside <Combobox>`)
    return context
}

// A text field with a list of suggestions (APG combobox, list autocomplete, manual selection).
// Typing filters the list; Down/Up open it and move the highlight; Enter chooses; Escape closes,
// or clears the field when closed. Focus stays in the field the whole time.
//
// v-model:value for the chosen option, v-model:input-value for the text (both optional)
export const Combobox = defineComponent({
    name: 'Combobox',
    props: {
        // The chosen option's value. `default: undefined` keeps "not given" apart from null
        value: { type: String as PropType<string | null>, default: undefined },
        defaultValue: { type: String as PropType<string | null>, default: null },
        // The text in the field
        inputValue: { type: String, default: undefined },
        defaultInputValue: { type: String, default: '' },
        // Which options show for the typed text. false shows every option (you filter, e.g. on the server)
        filter: { type: [Function, Boolean] as PropType<ComboboxFilter | false>, default: undefined },
        // Keep text that matches no option when focus leaves. Otherwise the field goes back to the chosen option
        allowCustomValue: Boolean,
    },
    emits: {
        'update:value': (value: string | null) => value === null || typeof value === 'string',
        'update:inputValue': (text: string) => typeof text === 'string',
        'open-change': (open: boolean) => typeof open === 'boolean',
    },
    setup(props, { slots, emit }) {
        const ownValue = ref(props.defaultValue)
        const ownInput = ref(props.defaultInputValue)
        const open = ref(false)
        // What the user typed since the list last opened: only that filters
        const query = ref('')
        const activeId = ref<string | null>(null)
        const options = reactive(new Map<string, OptionInfo>())
        let pendingHighlight: 'first' | 'last' | null = null

        const currentValue = computed(() => (props.value !== undefined ? props.value : ownValue.value))
        const currentInput = computed(() => (props.inputValue !== undefined ? props.inputValue : ownInput.value))
        const filter = computed(() => (props.filter === undefined ? defaultFilter : props.filter))
        const isVisible = (value: string) => filter.value === false || query.value.trim() === '' || filter.value(options.get(value)?.text ?? '', query.value)
        const visibleCount = computed(() => Array.from(options.keys()).filter(isVisible).length)
        const label = computed(() => (currentValue.value !== null ? options.get(currentValue.value)?.text : undefined))

        const setOpen = (next: boolean) => {
            if (next === open.value) return
            open.value = next
            emit('open-change', next)
        }
        const setText = (text: string) => {
            if (props.inputValue === undefined) ownInput.value = text
            emit('update:inputValue', text)
        }
        const setValue = (next: string | null) => {
            if (next === currentValue.value) return
            if (props.value === undefined) ownValue.value = next
            emit('update:value', next)
        }

        const context = reactive({
            open,
            expanded: computed(() => open.value && visibleCount.value > 0),
            inputValue: currentInput,
            value: currentValue,
            activeId: computed(() => (open.value && visibleCount.value > 0 ? activeId.value : null)),
            setActiveId: (id: string | null) => {
                activeId.value = id
            },
            inputId: useId(),
            listboxId: useId(),
            labelId: useId(),
            hasLabel: false,
            listbox: null as HTMLElement | null,
            input: null as HTMLElement | null,
            visibleCount,
            isVisible,
            register: (value: string, info: OptionInfo) => {
                const known = options.get(value)
                if (known?.text !== info.text || known?.disabled !== info.disabled) options.set(value, info)
            },
            unregister: (value: string) => {
                options.delete(value)
            },
            openList: (highlight: 'first' | 'last' | null) => {
                query.value = ''
                activeId.value = null
                pendingHighlight = highlight
                setOpen(true)
            },
            close: () => {
                setOpen(false)
                activeId.value = null
            },
            type: (text: string) => {
                setText(text)
                query.value = text
                activeId.value = null
                setOpen(true)
            },
            select: (value: string) => {
                setValue(value)
                setText(options.get(value)?.text ?? value)
                query.value = ''
                activeId.value = null
                setOpen(false)
            },
            clear: () => {
                setText('')
                setValue(null)
                query.value = ''
            },
            // Focus left the field
            leave: () => {
                setOpen(false)
                activeId.value = null
                if (props.allowCustomValue) return
                if (currentInput.value.trim() === '') setValue(null)
                else if (currentInput.value !== (label.value ?? '')) setText(label.value ?? '')
            },
        }) as unknown as ComboboxContext
        provide(ComboboxKey, context)

        // The field shows the chosen option's text when the value changes (or its option appears)
        watch([currentValue, label], ([value, text], [previousValue]) => {
            if (props.inputValue !== undefined) return
            if (text !== undefined || value === null) ownInput.value = text ?? ''
            else if (value !== previousValue) ownInput.value = ''
        })

        onMounted(() => {
            // Highlight once the list is open and filtered
            watch(
                open,
                (isOpen) => {
                    if (!isOpen || !pendingHighlight) return
                    activeId.value = initialActive(context.listbox, currentValue.value, pendingHighlight)
                    pendingHighlight = null
                },
                { flush: 'post' },
            )
            watch(activeId, (id) => scrollIntoView(context.listbox, id), { flush: 'post' })
        })

        return () => h('div', { 'data-open': context.expanded ? '' : undefined }, slots.default?.())
    },
})

// The visible label of the field
export const ComboboxLabel = defineComponent({
    name: 'ComboboxLabel',
    setup(_, { slots }) {
        const combobox = useCombobox('Label')
        onMounted(() => (combobox.hasLabel = true))
        onBeforeUnmount(() => (combobox.hasLabel = false))
        return () => h('label', { id: combobox.labelId, for: combobox.inputId }, slots.default?.())
    },
})

// The text field (role="combobox"). Other input attributes (placeholder, name, required) pass through
export const ComboboxInput = defineComponent({
    name: 'ComboboxInput',
    inheritAttrs: false,
    setup(_, { attrs }) {
        const combobox = useCombobox('Input')

        return () => {
            const { onInput, onKeydown, onBlur, ...rest } = attrs
            return h('input', {
                autocomplete: 'off',
                ...rest,
                ref: (el: unknown) => (combobox.input = el as HTMLElement | null),
                id: combobox.inputId,
                type: 'text',
                role: 'combobox',
                'aria-expanded': combobox.expanded ? 'true' : 'false',
                'aria-controls': combobox.listboxId,
                'aria-autocomplete': 'list',
                'aria-activedescendant': combobox.activeId ?? undefined,
                value: combobox.inputValue,
                onInput: (event: Event) => {
                    callHandler(onInput, event)
                    combobox.type((event.target as HTMLInputElement).value)
                },
                onKeydown: (event: KeyboardEvent) => {
                    callHandler(onKeydown, event)
                    if (event.defaultPrevented) return
                    const action = inputKeyAction(event, combobox.expanded, combobox.activeId !== null)
                    if (!action) return
                    if (action.type === 'clear') {
                        if (combobox.inputValue !== '' || combobox.value !== null) {
                            event.preventDefault()
                            combobox.clear()
                        }
                        return
                    }
                    event.preventDefault()
                    if (action.type === 'open') combobox.openList(action.highlight)
                    else if (action.type === 'move') combobox.setActiveId(moveActive(combobox.listbox, combobox.activeId, action.move))
                    else if (action.type === 'close') combobox.close()
                    else if (action.type === 'select') {
                        const chosen = valueOf(combobox.listbox, combobox.activeId)
                        if (chosen !== null) combobox.select(chosen)
                    }
                },
                onBlur: (event: FocusEvent) => {
                    callHandler(onBlur, event)
                    combobox.leave()
                },
            })
        }
    },
})

// Optional button that opens and closes the list. Out of the tab order (the field has the keys);
// named by the label unless you give it aria-label
export const ComboboxTrigger = defineComponent({
    name: 'ComboboxTrigger',
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
        const combobox = useCombobox('Trigger')
        return () => {
            const { onClick, onPointerdown, ...rest } = attrs
            return h(
                'button',
                {
                    'aria-labelledby': rest['aria-label'] || !combobox.hasLabel ? undefined : combobox.labelId,
                    ...rest,
                    type: 'button',
                    tabindex: -1,
                    'aria-controls': combobox.listboxId,
                    'aria-expanded': combobox.expanded ? 'true' : 'false',
                    onPointerdown: (event: PointerEvent) => {
                        callHandler(onPointerdown, event)
                        // Keep focus in the field
                        event.preventDefault()
                    },
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        if (event.defaultPrevented) return
                        combobox.input?.focus()
                        if (combobox.expanded) combobox.close()
                        else combobox.openList(null)
                    },
                },
                slots.default?.(),
            )
        }
    },
})

// The popup list. Hidden while closed or when nothing matches
export const ComboboxListbox = defineComponent({
    name: 'ComboboxListbox',
    setup(_, { slots, attrs }) {
        const combobox = useCombobox('Listbox')
        return () =>
            h(
                'div',
                {
                    'aria-labelledby': attrs['aria-label'] || !combobox.hasLabel ? undefined : combobox.labelId,
                    ref: (el: unknown) => (combobox.listbox = el as HTMLElement | null),
                    id: combobox.listboxId,
                    role: 'listbox',
                    hidden: !combobox.expanded,
                },
                slots.default?.(),
            )
    },
})

// One suggestion. Its text (or textValue) filters and fills the field. The slot gets { selected, highlighted }
export const ComboboxOption = defineComponent({
    name: 'ComboboxOption',
    inheritAttrs: false,
    props: {
        value: { type: String, required: true },
        // The text that filters and fills the field, when the visible text isn't plain
        textValue: { type: String, default: undefined },
        disabled: Boolean,
    },
    slots: Object as SlotsType<{ default?: { selected: boolean; highlighted: boolean } }>,
    setup(props, { slots, attrs }) {
        const combobox = useCombobox('Option')
        const id = useId()
        const el = ref<HTMLElement | null>(null)

        const sync = () => {
            const text = props.textValue ?? el.value?.textContent?.trim() ?? ''
            combobox.register(props.value, { text, disabled: props.disabled })
            return text
        }
        onMounted(() => {
            if (!sync() && isDev()) console.warn(`Combobox.Option "${props.value}" has no text to filter and fill the field. Add text-value.`)
        })
        onUpdated(() => nextTick(sync))
        onBeforeUnmount(() => combobox.unregister(props.value))

        return () => {
            const { onClick, onPointerdown, onPointermove, ...rest } = attrs
            const highlighted = combobox.activeId === id
            const selected = combobox.value === props.value
            return h(
                'div',
                {
                    ...rest,
                    ref: el,
                    id,
                    role: 'option',
                    // The APG combobox marks the highlighted option as selected (it is where Enter goes)
                    'aria-selected': highlighted ? 'true' : 'false',
                    'aria-disabled': props.disabled ? 'true' : undefined,
                    hidden: !combobox.isVisible(props.value),
                    'data-value': props.value,
                    'data-highlighted': highlighted ? '' : undefined,
                    'data-selected': selected ? '' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                    onPointerdown: (event: PointerEvent) => {
                        callHandler(onPointerdown, event)
                        // Keep focus in the field
                        event.preventDefault()
                    },
                    onPointermove: (event: PointerEvent) => {
                        callHandler(onPointermove, event)
                        if (!props.disabled && !highlighted) combobox.setActiveId(id)
                    },
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        if (!props.disabled && !event.defaultPrevented) combobox.select(props.value)
                    },
                },
                slots.default?.({ selected, highlighted }) as never,
            )
        }
    },
})

// Shown (and announced, politely) while the list is open and nothing matches
export const ComboboxEmpty = defineComponent({
    name: 'ComboboxEmpty',
    setup(_, { slots }) {
        const combobox = useCombobox('Empty')
        return () =>
            h('div', { role: 'status' }, combobox.open && combobox.inputValue.trim() !== '' && combobox.visibleCount === 0 ? slots.default?.() : undefined)
    },
})
