import { Disclosure as DisclosureRoot, DisclosureTrigger, DisclosurePanel } from './Disclosure'

// Dot syntax in templates: <Disclosure.Trigger>, <Disclosure.Panel>
export const Disclosure = Object.assign(DisclosureRoot, {
    Trigger: DisclosureTrigger,
    Panel: DisclosurePanel,
})

export { DisclosureTrigger, DisclosurePanel }
export type { DisclosureState } from './Disclosure'
