import { defineComponent, h, onBeforeUnmount, onMounted, ref, type PropType } from 'vue'
import { MOUNT_DELAY, type Politeness } from '../../components/Alert/announce'

// A message screen readers read out as soon as it appears or changes, without moving focus.
// Keep it mounted and change its slot, or mount it with the message: both are announced.
export const Alert = defineComponent({
    name: 'Alert',
    props: {
        // assertive (default, role="alert") interrupts: for errors and anything urgent.
        // polite (role="status") waits: for "Saved", "3 results"
        politeness: { type: String as PropType<Politeness>, default: 'assertive' },
        // Shows the content a moment after the region mounts, so screen readers announce it.
        // Turn off for content that is there on page load (server-rendered errors): it renders at once
        delayOnMount: { type: Boolean, default: true },
    },
    setup(props, { slots }) {
        const ready = ref(!props.delayOnMount)
        let timer: ReturnType<typeof setTimeout> | undefined

        onMounted(() => {
            if (!ready.value) timer = setTimeout(() => (ready.value = true), MOUNT_DELAY)
        })
        onBeforeUnmount(() => clearTimeout(timer))

        return () =>
            h(
                'div',
                { role: props.politeness === 'assertive' ? 'alert' : 'status', 'aria-atomic': 'true' },
                ready.value ? slots.default?.() : undefined,
            )
    },
})
