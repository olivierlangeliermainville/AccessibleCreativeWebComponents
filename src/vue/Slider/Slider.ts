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
    shallowRef,
    useId,
    type InjectionKey,
    type PropType,
} from 'vue'
import {
    closestThumb,
    isRtl,
    keyValue,
    percentOf,
    pointerValue,
    rangeStyle,
    setThumb,
    snap,
    thumbBounds,
    thumbStyle,
    warnIfUnnamed,
    type Orientation,
    type SliderConfig,
} from '../../components/Slider/logic'
import { callHandler } from '../shared'

type SliderContext = {
    values: number[]
    config: SliderConfig
    orientation: Orientation
    disabled: boolean
    rtl: boolean
    labelId: string
    hasLabel: boolean
    track: HTMLElement | null
    getValueText?: (value: number, index: number) => string
    move: (index: number, value: number) => boolean
    commit: () => void
}

const SliderKey: InjectionKey<SliderContext> = Symbol('Slider')

function useSlider(part: string) {
    const context = inject(SliderKey, null)
    if (!context) throw new Error(`Slider.${part} must be used inside <Slider>`)
    return context
}

const partAttributes = (context: SliderContext) => ({
    'data-orientation': context.orientation,
    'data-disabled': context.disabled ? '' : undefined,
})

// One or more values on a range (volume, a price range). Each thumb is role="slider": arrows step,
// PageUp/PageDown take big steps, Home/End jump to the ends. Thumbs can't cross.
//
// Uncontrolled: <Slider :default-value="[20, 80]">
// Controlled:   <Slider v-model:value="range">  (@value-commit once a key press or drag is done)
export const Slider = defineComponent({
    name: 'Slider',
    inheritAttrs: false,
    props: {
        // One number per thumb, in order: [50] or [20, 80]
        value: { type: Array as PropType<number[]>, default: undefined },
        defaultValue: { type: Array as PropType<number[]>, default: undefined },
        min: { type: Number, default: 0 },
        max: { type: Number, default: 100 },
        step: { type: Number, default: 1 },
        // PageUp / PageDown; a tenth of the range by default
        largeStep: { type: Number, default: undefined },
        // Thumbs keep at least this many steps apart
        minStepsBetweenThumbs: { type: Number, default: 0 },
        orientation: { type: String as PropType<Orientation>, default: 'horizontal' },
        disabled: Boolean,
        // Submitted with a form: one hidden input per thumb, all with this name
        name: { type: String, default: undefined },
        // What screen readers say for a value ("$20", "Medium"); the number by default
        getValueText: { type: Function as PropType<(value: number, index: number) => string>, default: undefined },
    },
    emits: {
        'update:value': (values: number[]) => Array.isArray(values),
        'value-commit': (values: number[]) => Array.isArray(values),
    },
    setup(props, { slots, attrs, emit }) {
        const config = computed<SliderConfig>(() => ({
            min: props.min,
            max: props.max,
            step: props.step,
            largeStep: props.largeStep ?? Math.max(props.step, snap((props.max - props.min) / 10, { min: 0, max: props.max - props.min, step: props.step })),
            minStepsBetweenThumbs: props.minStepsBetweenThumbs,
        }))
        const own = ref((props.defaultValue ?? [props.min]).map((v) => snap(v, config.value)))
        const isControlled = computed(() => props.value !== undefined)
        const values = computed(() => (isControlled.value ? props.value! : own.value))
        const root = ref<HTMLElement | null>(null)
        const dragging = ref(false)
        let activeThumb = 0
        // Pointer moves can come faster than the parent updates: keep the newest values here
        let pending: number[] | null = null
        const latest = () => pending ?? values.value

        const context = reactive({
            values,
            config,
            orientation: computed(() => props.orientation),
            disabled: computed(() => props.disabled),
            rtl: false,
            labelId: useId(),
            hasLabel: false,
            track: shallowRef<HTMLElement | null>(null),
            getValueText: computed(() => props.getValueText),
            move: (index: number, next: number) => {
                const current = latest()
                const updated = setThumb(current, index, next, config.value)
                if (updated === current) return false
                pending = updated
                if (!isControlled.value) own.value = updated
                emit('update:value', updated)
                return true
            },
            commit: () => {
                emit('value-commit', latest())
                pending = null
            },
        }) as unknown as SliderContext
        provide(SliderKey, context)

        onMounted(() => {
            context.rtl = isRtl(root.value)
            warnIfUnnamed(root.value, context.labelId)
        })

        const thumbs = () => Array.from(root.value?.querySelectorAll<HTMLElement>('[role="slider"]') ?? [])
        const valueAt = (event: PointerEvent) =>
            pointerValue({ x: event.clientX, y: event.clientY }, (context.track ?? root.value)!.getBoundingClientRect(), config.value, context.rtl, props.orientation)

        const onPointerDown = (event: PointerEvent) => {
            callHandler(attrs.onPointerdown, event)
            if (event.defaultPrevented || props.disabled || event.button !== 0) return
            const target = (event.target as HTMLElement).closest<HTMLElement>('[role="slider"]')
            // Presses on the label or anything else around the track don't move a thumb
            if (!target && context.track && !context.track.contains(event.target as Node)) return
            const list = thumbs()
            const pointed = valueAt(event)
            activeThumb = target && list.includes(target) ? list.indexOf(target) : closestThumb(values.value, pointed)
            // Keep focus on the thumb being moved, not wherever the press landed
            event.preventDefault()
            list[activeThumb]?.focus()
            if (!target) context.move(activeThumb, pointed)
            ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
            dragging.value = true
        }
        const onPointerMove = (event: PointerEvent) => {
            if (dragging.value) context.move(activeThumb, valueAt(event))
        }
        const onPointerUp = (event: PointerEvent) => {
            if (!dragging.value) return
            dragging.value = false
            ;(event.currentTarget as HTMLElement).releasePointerCapture?.(event.pointerId)
            context.commit()
        }

        return () => {
            const multiple = values.value.length > 1
            // onPointerdown is called first by onPointerDown, so its preventDefault() can cancel the press
            const { style, ...rest } = Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== 'onPointerdown'))
            return h(
                'div',
                {
                    role: multiple ? 'group' : undefined,
                    'aria-labelledby': multiple && context.hasLabel && !attrs['aria-label'] ? context.labelId : undefined,
                    ...rest,
                    ref: root,
                    ...partAttributes(context),
                    'data-dragging': dragging.value ? '' : undefined,
                    style: [{ touchAction: 'none' }, style],
                    onPointerdown: onPointerDown,
                    onPointermove: onPointerMove,
                    onPointerup: onPointerUp,
                    onPointercancel: onPointerUp,
                },
                [
                    slots.default?.(),
                    props.name !== undefined &&
                        values.value.map((v, i) => h('input', { key: i, type: 'hidden', name: props.name, value: v, disabled: props.disabled })),
                ],
            )
        }
    },
})

// Names the slider (one thumb) or the group of thumbs (several)
export const SliderLabel = defineComponent({
    name: 'SliderLabel',
    setup(_, { slots }) {
        const context = useSlider('Label')
        onMounted(() => (context.hasLabel = true))
        onBeforeUnmount(() => (context.hasLabel = false))
        return () => h('span', { id: context.labelId }, slots.default?.())
    },
})

// The bar. Pointer positions are measured on it; put Range and the thumbs inside
export const SliderTrack = defineComponent({
    name: 'SliderTrack',
    setup(_, { slots }) {
        const context = useSlider('Track')
        const el = ref<HTMLElement | null>(null)
        onMounted(() => (context.track = el.value))
        onBeforeUnmount(() => (context.track = null))
        return () => h('div', { ref: el, ...partAttributes(context), style: { position: 'relative' } }, slots.default?.())
    },
})

// The filled part: from the start to the thumb, or between the first and last thumbs
export const SliderRange = defineComponent({
    name: 'SliderRange',
    setup() {
        const context = useSlider('Range')
        return () => h('div', { ...partAttributes(context), style: rangeStyle(context.values, context.config, context.rtl, context.orientation) })
    },
})

export const SliderThumb = defineComponent({
    name: 'SliderThumb',
    inheritAttrs: false,
    props: {
        // Which value this thumb moves; 0 for a single thumb
        index: { type: Number, default: 0 },
    },
    setup(props, { attrs }) {
        const context = useSlider('Thumb')

        return () => {
            const value = context.values[props.index] ?? context.config.min
            const bounds = thumbBounds(context.values, props.index, context.config)
            const single = context.values.length === 1
            const { onKeydown, style, ...rest } = attrs
            return h('span', {
                'aria-labelledby': single && context.hasLabel && !attrs['aria-label'] ? context.labelId : undefined,
                ...rest,
                role: 'slider',
                tabindex: context.disabled ? undefined : 0,
                'aria-valuenow': value,
                'aria-valuemin': bounds.min,
                'aria-valuemax': bounds.max,
                'aria-valuetext': context.getValueText?.(value, props.index),
                'aria-orientation': context.orientation,
                'aria-disabled': context.disabled || undefined,
                ...partAttributes(context),
                style: [thumbStyle(percentOf(value, context.config), context.rtl, context.orientation), style],
                onKeydown: (event: KeyboardEvent) => {
                    callHandler(onKeydown, event)
                    if (event.defaultPrevented || context.disabled) return
                    const next = keyValue(event.key, value, context.config, bounds, context.rtl, context.orientation)
                    if (next === null) return
                    event.preventDefault()
                    if (context.move(props.index, next)) context.commit()
                },
            })
        }
    },
})
