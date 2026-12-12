import { computed, defineComponent, h, inject, onMounted, provide, reactive, ref, type InjectionKey, type SlotsType } from 'vue'
import { stateAttributes, warnIfUnnamed } from '../../components/Switch/shared'
import { callHandler } from '../shared'

const SwitchKey: InjectionKey<{ checked: boolean; disabled: boolean }> = Symbol('Switch')

// An on/off setting that applies at once (Wi-Fi, dark mode). Name it with <label for>, aria-label
// or aria-labelledby, and keep that name the same in both states: aria-checked says on or off.
//
// Uncontrolled: <Switch default-checked>
// Controlled:   <Switch v-model:checked="wifi">
// Attributes and listeners go to the <button>; the slot gets { checked }.
export const Switch = defineComponent({
    name: 'Switch',
    inheritAttrs: false,
    props: {
        // Controlled. `default: undefined` keeps "not given" apart from false.
        checked: { type: Boolean, default: undefined },
        // Uncontrolled starting value
        defaultChecked: Boolean,
        disabled: Boolean,
        // In a form: submitted as name=value while on, left out while off (like a checkbox)
        name: { type: String, default: undefined },
        value: { type: String, default: 'on' },
    },
    emits: {
        'update:checked': (checked: boolean) => typeof checked === 'boolean',
    },
    slots: Object as SlotsType<{ default?: { checked: boolean } }>,
    setup(props, { slots, attrs, emit, expose }) {
        const ownChecked = ref(props.defaultChecked)
        const isControlled = computed(() => props.checked !== undefined)
        const isChecked = computed(() => (isControlled.value ? props.checked! : ownChecked.value))
        const el = ref<HTMLButtonElement | null>(null)

        provide(SwitchKey, reactive({ checked: isChecked, disabled: computed(() => props.disabled) }))
        expose({ el, focus: (options?: FocusOptions) => el.value?.focus(options) })
        onMounted(() => warnIfUnnamed(el.value))

        return () => {
            const { onClick, ...rest } = attrs
            const button = h(
                'button',
                {
                    type: 'button',
                    ...rest,
                    ref: el,
                    role: 'switch',
                    'aria-checked': isChecked.value ? 'true' : 'false',
                    disabled: props.disabled,
                    ...stateAttributes(isChecked.value, props.disabled),
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to cancel the toggle
                        if (event.defaultPrevented) return
                        const next = !isChecked.value
                        if (!isControlled.value) ownChecked.value = next
                        emit('update:checked', next)
                    },
                },
                slots.default?.({ checked: isChecked.value }),
            )
            if (props.name === undefined || !isChecked.value) return button
            return [button, h('input', { type: 'hidden', name: props.name, value: props.value, disabled: props.disabled })]
        }
    },
})

// The moving knob. Decorative (aria-hidden); style it with data-checked / data-state
export const SwitchThumb = defineComponent({
    name: 'SwitchThumb',
    setup() {
        const context = inject(SwitchKey, null)
        if (!context) throw new Error('Switch.Thumb must be used inside <Switch>')
        return () => h('span', { 'aria-hidden': 'true', ...stateAttributes(context.checked, context.disabled) })
    },
})
