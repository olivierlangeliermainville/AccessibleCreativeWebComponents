import { computed, defineComponent, h, ref, type SlotsType } from 'vue'
import { Button, type ButtonExposed, type ButtonState } from './Button'
import { callHandler } from '../shared'

// A button that stays on or off (bold, mute, favourite).
// Keep the label the same in both states: aria-pressed already tells
// screen readers whether it's on. Changing the label too says it twice.
//
// Uncontrolled: <ToggleButton default-pressed>
// Controlled:   <ToggleButton v-model:pressed="bold">
// Every Button prop (disabled, loading, ...) works here too.
export const ToggleButton = defineComponent({
    name: 'ToggleButton',
    inheritAttrs: false,
    props: {
        // Controlled. `default: undefined` keeps "not given" apart from false.
        pressed: { type: Boolean, default: undefined },
        // Uncontrolled starting value
        defaultPressed: Boolean,
    },
    emits: {
        'update:pressed': (pressed: boolean) => typeof pressed === 'boolean',
    },
    slots: Object as SlotsType<{ default?: (state: ButtonState) => unknown }>,
    setup(props, { slots, attrs, emit, expose }) {
        const ownPressed = ref(props.defaultPressed)
        const isControlled = computed(() => props.pressed !== undefined)
        const isPressed = computed(() => (isControlled.value ? props.pressed! : ownPressed.value))

        const buttonRef = ref<ButtonExposed | null>(null)
        expose({
            el: computed(() => buttonRef.value?.el ?? null),
            focus: (options?: FocusOptions) => buttonRef.value?.focus(options),
        })

        return () => {
            const { onClick, ...rest } = attrs
            return h(
                Button,
                {
                    ...rest,
                    ref: buttonRef,
                    'aria-pressed': isPressed.value ? 'true' : 'false',
                    onClick: (event: MouseEvent) => {
                        callHandler(onClick, event)
                        // Call event.preventDefault() in your @click to cancel the toggle
                        if (event.defaultPrevented) return
                        const next = !isPressed.value
                        if (!isControlled.value) ownPressed.value = next
                        emit('update:pressed', next)
                    },
                },
                slots,
            )
        }
    },
})
