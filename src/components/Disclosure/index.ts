import DisclosureRoot, { DisclosureTrigger, DisclosurePanel } from './Disclosure'

// Dot notation: works in client components
export const Disclosure = Object.assign(DisclosureRoot, {
    Trigger: DisclosureTrigger,
    Panel: DisclosurePanel,
})

// Named exports: work everywhere, including server components
export { DisclosureTrigger, DisclosurePanel }
export type { DisclosureProps, DisclosureState } from './Disclosure'
