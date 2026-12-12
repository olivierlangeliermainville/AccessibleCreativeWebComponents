import { computed, defineComponent, h, inject, nextTick, onBeforeUnmount, onMounted, provide, reactive, ref, useId, type InjectionKey, type PropType } from 'vue'
import { itemAttributes, warnIfUnnamed } from '../../components/RadioGroup/shared'
import { callHandler } from '../shared'

type RadioGroupContext = {
    name: string
    value: string | null
    select: (value: string) => void
    disabled: boolean
    required: boolean
    labelId: string
    hasLabel: boolean
}

const RadioGroupKey: InjectionKey<RadioGroupContext> = Symbol('RadioGroup')

function useRadioGroup(part: string) {
    const context = inject(RadioGroupKey, null)
    if (!context) throw new Error(`RadioGroup.${part} must be used inside <RadioGroup>`)
    return context
}

// One choice out of a few, all visible (shipping speed, plan, size). Native radios do the
// keyboard: Tab reaches the chosen one (or the first), arrows move and choose, skipping disabled.
//
// Uncontrolled: <RadioGroup default-value="standard">
// Controlled:   <RadioGroup v-model:value="speed">
export const RadioGroup = defineComponent({
    name: 'RadioGroup',
    props: {
        // Controlled; null when nothing is chosen yet. `default: undefined` keeps "not given" apart
        value: { type: String as PropType<string | null>, default: undefined },
        // Uncontrolled starting value
        defaultValue: { type: String as PropType<string | null>, default: null },
        // Shared by every radio; generated when left out. Give one to submit it with a form
        name: { type: String, default: undefined },
        disabled: Boolean,
        // The form can't be sent until one is chosen
        required: Boolean,
    },
    emits: {
        'update:value': (value: string) => typeof value === 'string',
    },
    setup(props, { slots, attrs, emit }) {
        const own = ref<string | null>(props.defaultValue)
        const isControlled = computed(() => props.value !== undefined)
        const generatedName = useId()
        const el = ref<HTMLElement | null>(null)

        const context = reactive({
            name: computed(() => props.name ?? generatedName),
            value: computed(() => (isControlled.value ? props.value! : own.value)),
            select: (next: string) => {
                if (!isControlled.value) own.value = next
                emit('update:value', next)
            },
            disabled: computed(() => props.disabled),
            required: computed(() => props.required),
            labelId: useId(),
            hasLabel: false,
        }) as RadioGroupContext
        provide(RadioGroupKey, context)

        onMounted(() => warnIfUnnamed(el.value, context.labelId))

        return () =>
            h(
                'div',
                {
                    'aria-labelledby': context.hasLabel && !attrs['aria-label'] ? context.labelId : undefined,
                    ref: el,
                    role: 'radiogroup',
                    'aria-disabled': props.disabled || undefined,
                    'aria-required': props.required || undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                },
                slots.default?.(),
            )
    },
})

// Names the group: the question the options answer
export const RadioGroupLabel = defineComponent({
    name: 'RadioGroupLabel',
    setup(_, { slots }) {
        const context = useRadioGroup('Label')
        onMounted(() => (context.hasLabel = true))
        onBeforeUnmount(() => (context.hasLabel = false))
        return () => h('span', { id: context.labelId }, slots.default?.())
    },
})

// A native <input type="radio">. Wrap it in a <label> with its text. Style it with appearance-none
// and data-state, or hide it visually and style a sibling (peer-data-[state=checked]).
export const RadioGroupItem = defineComponent({
    name: 'RadioGroupItem',
    inheritAttrs: false,
    props: {
        value: { type: String, required: true },
        disabled: Boolean,
    },
    setup(props, { attrs, expose }) {
        const group = useRadioGroup('Item')
        const el = ref<HTMLInputElement | null>(null)
        expose({ el, focus: (options?: FocusOptions) => el.value?.focus(options) })

        return () => {
            const { onChange, ...rest } = attrs
            const checked = group.value === props.value
            const disabled = group.disabled || props.disabled
            return h('input', {
                ...rest,
                ref: el,
                type: 'radio',
                name: group.name,
                value: props.value,
                checked,
                disabled,
                required: group.required,
                ...itemAttributes(checked, disabled),
                onChange: (event: Event) => {
                    callHandler(onChange, event)
                    if ((event.target as HTMLInputElement).checked) group.select(props.value)
                    // If the parent keeps the old value nothing re-renders, so put the DOM back: the
                    // browser also unchecked the previous radio, so the whole group is restored
                    nextTick(() => {
                        el.value
                            ?.closest('[role="radiogroup"]')
                            ?.querySelectorAll<HTMLInputElement>('input[type="radio"]')
                            .forEach((radio) => (radio.checked = radio.value === group.value))
                    })
                },
            })
        }
    },
})
