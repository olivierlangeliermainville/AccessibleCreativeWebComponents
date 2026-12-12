import { defineComponent, h, onMounted, onUpdated, ref, type PropType, type SlotsType } from 'vue'
import { callHandler, isDev, visuallyHidden } from '../shared'

// What the button is doing right now. Given to the default slot, and mirrored as
// data attributes (data-disabled, data-loading, data-pressed) for plain CSS.
export type ButtonState = {
    disabled: boolean
    loading: boolean
    // Only defined for toggle buttons (anything with aria-pressed)
    pressed: boolean | undefined
}

// What a template ref on <Button> or <ToggleButton> gives you
export type ButtonExposed = {
    el: HTMLButtonElement | null
    focus: (options?: FocusOptions) => void
}

export const Button = defineComponent({
    name: 'Button',
    // Attributes and listeners go to the <button>, not to the status region next to it
    inheritAttrs: false,
    props: {
        type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
        disabled: Boolean,
        // Blocks activation and marks the button busy. It stays focusable so
        // keyboard and screen reader users don't lose their place.
        loading: Boolean,
        // Announced politely by screen readers while loading, e.g. "Saving…"
        loadingLabel: String,
        // Keep a disabled button in the tab order (aria-disabled instead of disabled),
        // so users can still find it and read why it's unavailable.
        focusableWhenDisabled: Boolean,
    },
    slots: Object as SlotsType<{ default?: (state: ButtonState) => unknown }>,
    setup(props, { slots, attrs, expose }) {
        const buttonRef = ref<HTMLButtonElement | null>(null)
        // A template ref on <Button> gets this: `buttonRef.value.el` is the <button>
        expose({ el: buttonRef, focus: (options?: FocusOptions) => buttonRef.value?.focus(options) })

        // Icon-only buttons need a name. Warn in development if there is none.
        const checkName = () => {
            if (!isDev()) return
            const node = buttonRef.value
            if (!node) return
            const named =
                node.textContent?.trim() ||
                node.getAttribute('aria-label') ||
                node.getAttribute('aria-labelledby') ||
                node.getAttribute('title')
            if (!named) {
                console.warn(
                    'Button has no accessible name. Add visible text, aria-label or aria-labelledby (common with icon-only buttons).',
                )
            }
        }
        onMounted(checkName)
        onUpdated(checkName)

        return () => {
            const { onClick, ...rest } = attrs
            const ariaPressed = attrs['aria-pressed']
            const state: ButtonState = {
                disabled: props.disabled,
                loading: props.loading,
                pressed:
                    ariaPressed === undefined || ariaPressed === null
                        ? undefined
                        : ariaPressed === true || ariaPressed === 'true',
            }

            // Native disabled removes the button from the tab order. Loading never does
            // that, because the button usually has focus when the user just clicked it.
            const nativeDisabled = props.disabled && !props.focusableWhenDisabled && !props.loading
            const inactive = props.disabled || props.loading

            const button = h(
                'button',
                {
                    ...rest,
                    ref: buttonRef,
                    type: props.type,
                    disabled: nativeDisabled,
                    'aria-disabled': inactive && !nativeDisabled ? 'true' : undefined,
                    'aria-busy': props.loading ? 'true' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                    'data-loading': props.loading ? '' : undefined,
                    'data-pressed': state.pressed ? '' : undefined,
                    onClick: (event: MouseEvent) => {
                        if (inactive) {
                            // Also stops form submission for type="submit"
                            event.preventDefault()
                            return
                        }
                        callHandler(onClick, event)
                    },
                },
                slots.default?.(state) as never,
            )

            if (props.loadingLabel === undefined) return button
            return [
                button,
                // Rendered all the time so the live region exists before it changes
                h('span', { role: 'status', style: visuallyHidden }, props.loading ? props.loadingLabel : ''),
            ]
        }
    },
})
