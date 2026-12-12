import { Accordion as AccordionRoot } from './Accordion'
import { AccordionItem, AccordionTrigger, AccordionPanel } from './AccordionItem'

// Dot syntax in templates: <Accordion.Item>, <Accordion.Trigger>, <Accordion.Panel>
export const Accordion = Object.assign(AccordionRoot, {
    Item: AccordionItem,
    Trigger: AccordionTrigger,
    Panel: AccordionPanel,
})

export { AccordionItem, AccordionTrigger, AccordionPanel }
export type { AccordionType } from './Accordion'
export type { HeadingTag } from './AccordionItem'
