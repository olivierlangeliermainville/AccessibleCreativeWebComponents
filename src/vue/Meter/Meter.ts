import { computed, defineComponent, h, inject, onBeforeUnmount, onMounted, provide, reactive, useId, type InjectionKey, type SlotsType } from 'vue'
import { level, percent } from '../../components/Meter/range'

type MeterContext = { percent: number; text: string; labelId: string; hasLabel: boolean }

const MeterKey: InjectionKey<MeterContext> = Symbol('Meter')

function useMeter() {
    const context = inject(MeterKey, null)
    if (!context) throw new Error('Meter parts must be used inside <Meter>')
    return context
}

// A value within a known range: disk use, battery, password strength. Not for progress (use
// <progress>) and not editable (use a Slider). Name it with <Meter.Label> or aria-label.
export const Meter = defineComponent({
    name: 'Meter',
    props: {
        value: { type: Number, required: true },
        min: { type: Number, default: 0 },
        max: { type: Number, default: 100 },
        // Regions, as on the native <meter>: they set data-level for styling
        low: { type: Number, default: undefined },
        high: { type: Number, default: undefined },
        optimum: { type: Number, default: undefined },
        // What screen readers say instead of the bare number ("72% full", "Strong")
        valueText: { type: String, default: undefined },
    },
    setup(props, { slots, attrs }) {
        const range = computed(() => ({ value: props.value, min: props.min, max: props.max, low: props.low, high: props.high, optimum: props.optimum }))
        const context = reactive({
            percent: computed(() => percent(range.value)),
            text: computed(() => props.valueText ?? `${Math.round(percent(range.value))}%`),
            labelId: useId(),
            hasLabel: false,
        }) as MeterContext
        provide(MeterKey, context)

        return () =>
            h(
                'div',
                {
                    'aria-labelledby': context.hasLabel && !attrs['aria-label'] ? context.labelId : undefined,
                    role: 'meter',
                    'aria-valuenow': props.value,
                    'aria-valuemin': props.min,
                    'aria-valuemax': props.max,
                    'aria-valuetext': props.valueText,
                    'data-level': level(range.value),
                    style: { '--meter-percent': `${context.percent}%` },
                },
                slots.default?.(),
            )
    },
})

// Names the meter (aria-labelledby)
export const MeterLabel = defineComponent({
    name: 'MeterLabel',
    setup(_, { slots }) {
        const context = useMeter()
        onMounted(() => (context.hasLabel = true))
        onBeforeUnmount(() => (context.hasLabel = false))
        return () => h('span', { id: context.labelId }, slots.default?.())
    },
})

// The filled part. Its width follows the value; override the style for vertical meters
export const MeterIndicator = defineComponent({
    name: 'MeterIndicator',
    setup() {
        useMeter()
        return () => h('div', { 'data-meter-indicator': '', style: { width: 'var(--meter-percent)' } })
    },
})

// The value as text: valueText, or the percentage. Hidden from screen readers, which already get it
// from the meter. The scoped slot gets { percent, text }.
export const MeterValue = defineComponent({
    name: 'MeterValue',
    slots: Object as SlotsType<{ default?: { percent: number; text: string } }>,
    setup(_, { slots }) {
        const context = useMeter()
        return () =>
            h('span', { 'aria-hidden': 'true' }, slots.default?.({ percent: context.percent, text: context.text }) ?? context.text)
    },
})
