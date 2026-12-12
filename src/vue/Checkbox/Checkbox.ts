import { computed, defineComponent, h, nextTick, onMounted, onUpdated, ref, type PropType } from 'vue'
import { stateAttributes, syncInput, warnIfUnnamed, type CheckedState } from '../../components/Checkbox/shared'
import { callHandler } from '../shared'

// A native <input type="checkbox"> with a third, mixed state. Style it with appearance-none and
// data-state="checked|unchecked|mixed", or hide it visually and style a sibling (peer-data-[…]).
//
// Uncontrolled: <Checkbox default-checked="mixed">
// Controlled:   <Checkbox v-model:checked="all"> (true, false or 'mixed')
// Attributes and listeners go to the <input>.
export const Checkbox = defineComponent({
    name: 'Checkbox',
    inheritAttrs: false,
    props: {
        // Controlled. `default: undefined` keeps "not given" apart from false.
        checked: { type: [Boolean, String] as PropType<CheckedState>, default: undefined },
        // Uncontrolled starting value
        defaultChecked: { type: [Boolean, String] as PropType<CheckedState>, default: false },
    },
    emits: {
        // A mixed checkbox becomes checked when clicked
        'update:checked': (checked: boolean) => typeof checked === 'boolean',
    },
    setup(props, { attrs, emit, expose }) {
        const own = ref<CheckedState>(props.defaultChecked)
        const isControlled = computed(() => props.checked !== undefined)
        const state = computed<CheckedState>(() => (isControlled.value ? props.checked! : own.value))
        const el = ref<HTMLInputElement | null>(null)

        expose({ el, focus: (options?: FocusOptions) => el.value?.focus(options) })
        onMounted(() => {
            syncInput(el.value, state.value)
            warnIfUnnamed(el.value)
        })
        onUpdated(() => syncInput(el.value, state.value))

        return () => {
            const { onChange, ...rest } = attrs
            return h('input', {
                ...rest,
                ref: el,
                type: 'checkbox',
                checked: state.value === true,
                indeterminate: state.value === 'mixed',
                ...stateAttributes(state.value),
                onChange: (event: Event) => {
                    callHandler(onChange, event)
                    const next = (event.target as HTMLInputElement).checked
                    if (!isControlled.value) own.value = next
                    emit('update:checked', next)
                    // If the parent keeps the old value nothing re-renders, so put the DOM back
                    nextTick(() => syncInput(el.value, state.value))
                },
            })
        }
    },
})
