import { defineComponent, h, onMounted, onUpdated, ref, type PropType } from 'vue'
import { visuallyHiddenStyle, warnIfUnnamed } from '../../components/Link/shared'

export type LinkCurrent = boolean | 'page' | 'step' | 'location' | 'date' | 'time'

// Always a real <a>. A link goes somewhere; for actions, use a Button.
// Attributes and listeners go to the <a>. A template ref gives `{ el }`.
export const Link = defineComponent({
    name: 'Link',
    inheritAttrs: false,
    props: {
        href: String,
        // Marks the link to the page (or step, location…) the user is on: aria-current. true means "page"
        current: { type: [Boolean, String] as PropType<LinkCurrent>, default: undefined },
        // Opens in a new tab, says so to screen readers, and adds rel="noopener noreferrer"
        newTab: Boolean,
        // What screen readers hear after the text when new-tab is set. Translate it here
        newTabLabel: { type: String, default: '(opens in a new tab)' },
        // Leads to another site: rel="external" and data-external, for an icon in your CSS
        external: Boolean,
        // Not available right now. Stays readable as a link, but has no href so it can't be followed
        disabled: Boolean,
    },
    setup(props, { slots, attrs, expose }) {
        const el = ref<HTMLAnchorElement | null>(null)
        expose({ el })

        const check = () => el.value && warnIfUnnamed(el.value)
        onMounted(check)
        onUpdated(check)

        return () => {
            const relValues = new Set(String(attrs.rel ?? '').split(/\s+/).filter(Boolean))
            if (props.newTab) {
                relValues.add('noopener')
                relValues.add('noreferrer')
            }
            if (props.external) relValues.add('external')
            const current = props.current === true ? 'page' : props.current || undefined

            return h(
                'a',
                {
                    ...attrs,
                    ref: el,
                    href: props.disabled ? undefined : props.href,
                    // Without href an <a> is no longer a link to assistive tech: give the role back
                    role: props.disabled ? 'link' : attrs.role,
                    'aria-disabled': props.disabled ? 'true' : undefined,
                    'aria-current': current,
                    target: props.newTab && !props.disabled ? '_blank' : undefined,
                    rel: relValues.size ? [...relValues].join(' ') : undefined,
                    'data-current': props.current ? '' : undefined,
                    'data-external': props.external ? '' : undefined,
                    'data-new-tab': props.newTab ? '' : undefined,
                    'data-disabled': props.disabled ? '' : undefined,
                },
                [slots.default?.(), props.newTab ? h('span', { style: visuallyHiddenStyle }, ` ${props.newTabLabel}`) : null],
            )
        }
    },
})
