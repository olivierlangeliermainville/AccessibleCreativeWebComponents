import type { ComponentType } from 'react'
import { Showcase as AccordionShowcase } from '../components/Accordion/Showcase'
import { Showcase as AlertShowcase } from '../components/Alert/Showcase'
import { Showcase as BreadcrumbShowcase } from '../components/Breadcrumb/Showcase'
import { Showcase as ButtonShowcase } from '../components/Button/Showcase'
import { Showcase as CarouselShowcase } from '../components/Carousel/Showcase'
import { Showcase as CheckboxShowcase } from '../components/Checkbox/Showcase'
import { Showcase as ComboboxShowcase } from '../components/Combobox/Showcase'
import { Showcase as DialogShowcase } from '../components/Dialog/Showcase'
import { Showcase as DisclosureShowcase } from '../components/Disclosure/Showcase'
import { Showcase as LandmarksShowcase } from '../components/Landmarks/Showcase'
import { Showcase as LinkShowcase } from '../components/Link/Showcase'
import { Showcase as MenuShowcase } from '../components/Menu/Showcase'
import { Showcase as MeterShowcase } from '../components/Meter/Showcase'
import { Showcase as PopoverShowcase } from '../components/Popover/Showcase'
import { Showcase as RadioGroupShowcase } from '../components/RadioGroup/Showcase'
import { Showcase as SliderShowcase } from '../components/Slider/Showcase'
import { Showcase as SwitchShowcase } from '../components/Switch/Showcase'
import { Showcase as TabsShowcase } from '../components/Tabs/Showcase'
import { Showcase as ToggleGroupShowcase } from '../components/ToggleGroup/Showcase'
import { Showcase as TooltipShowcase } from '../components/Tooltip/Showcase'
import { Showcase as TreeViewShowcase } from '../components/TreeView/Showcase'
import { accordionStyles } from './styles/Accordion'
import { alertStyles } from './styles/Alert'
import { breadcrumbStyles } from './styles/Breadcrumb'
import { buttonStyles } from './styles/Button'
import { carouselStyles } from './styles/Carousel'
import { checkboxStyles } from './styles/Checkbox'
import { comboboxStyles } from './styles/Combobox'
import { dialogStyles } from './styles/Dialog'
import { disclosureStyles } from './styles/Disclosure'
import { landmarksStyles } from './styles/Landmarks'
import { linkStyles } from './styles/Link'
import { menuStyles } from './styles/Menu'
import { meterStyles } from './styles/Meter'
import { popoverStyles } from './styles/Popover'
import { radioGroupStyles } from './styles/RadioGroup'
import { sliderStyles } from './styles/Slider'
import { switchStyles } from './styles/Switch'
import { tabsStyles } from './styles/Tabs'
import { toggleGroupStyles } from './styles/ToggleGroup'
import { tooltipStyles } from './styles/Tooltip'
import { treeViewStyles } from './styles/TreeView'
import type { StyleDef } from './styles/types'

export type Category = 'Actions' | 'Forms' | 'Disclosure' | 'Overlays' | 'Navigation' | 'Feedback' | 'Collections'

export type ComponentEntry = {
    slug: string
    name: string
    category: Category
    // One line for the cards on the home page
    tagline: string
    // A short paragraph for the top of the component's page
    intro: string
    Showcase: ComponentType
    styles: StyleDef[]
}

// Add a component here and it gets a card on the home page, a page, and a page for each style
export const components: ComponentEntry[] = [
    {
        slug: 'accordion',
        name: 'Accordion',
        category: 'Disclosure',
        tagline: 'Stacked sections that open one at a time, or several.',
        intro: 'A set of headings that each show and hide a panel. Arrow keys move between headings; Home and End jump to the first and last.',
        Showcase: AccordionShowcase,
        styles: accordionStyles,
    },
    {
        slug: 'alert',
        name: 'Alert',
        category: 'Feedback',
        tagline: 'Messages screen readers read out, without moving focus.',
        intro: 'Messages that screen readers read out when they appear or change, without moving focus. On screen they are just text, so they can look like anything.',
        Showcase: AlertShowcase,
        styles: alertStyles,
    },
    {
        slug: 'breadcrumb',
        name: 'Breadcrumb',
        category: 'Navigation',
        tagline: 'Where this page sits, as a trail of links.',
        intro: 'A labelled nav landmark around an ordered list. Screen readers hear how many steps there are and which one is the current page. Separators are drawn but never read.',
        Showcase: BreadcrumbShowcase,
        styles: breadcrumbStyles,
    },
    {
        slug: 'button',
        name: 'Button',
        category: 'Actions',
        tagline: 'Buttons and toggle buttons, with loading and disabled states.',
        intro: 'Button ships no styles. Style it with className, data attributes, or functions that receive its state. ToggleButton adds an on/off state with aria-pressed.',
        Showcase: ButtonShowcase,
        styles: buttonStyles,
    },
    {
        slug: 'carousel',
        name: 'Carousel',
        category: 'Collections',
        tagline: 'Slides you can drag, step through or let glide.',
        intro: 'A carousel with dragging, momentum, step or glide autoplay, and every label a screen reader hears. Slides out of view are hidden from screen readers and from Tab.',
        Showcase: CarouselShowcase,
        styles: carouselStyles,
    },
    {
        slug: 'checkbox',
        name: 'Checkbox',
        category: 'Forms',
        tagline: 'Native checkboxes, including the mixed state.',
        intro: 'A real checkbox input you can restyle completely, with a mixed state for “some of these” and a helper to work it out.',
        Showcase: CheckboxShowcase,
        styles: checkboxStyles,
    },
    {
        slug: 'combobox',
        name: 'Combobox',
        category: 'Forms',
        tagline: 'A text field with a list of suggestions.',
        intro: 'Type to filter a list, or fetch results as the user types. Focus stays in the field while the arrow keys move a highlight through the list.',
        Showcase: ComboboxShowcase,
        styles: comboboxStyles,
    },
    {
        slug: 'dialog',
        name: 'Dialog',
        category: 'Overlays',
        tagline: 'Modal dialogs, alert dialogs and drawers.',
        intro: 'A native <dialog> opened with showModal(): the rest of the page is inert, focus moves in and comes back to the trigger, the page stops scrolling, and Escape closes it.',
        Showcase: DialogShowcase,
        styles: dialogStyles,
    },
    {
        slug: 'disclosure',
        name: 'Disclosure',
        category: 'Disclosure',
        tagline: 'One button that shows and hides one panel.',
        intro: 'One button that shows and hides one panel. For a group where one opens at a time, use Accordion.',
        Showcase: DisclosureShowcase,
        styles: disclosureStyles,
    },
    {
        slug: 'landmarks',
        name: 'Landmarks',
        category: 'Navigation',
        tagline: 'Skip links, and a check for landmark mistakes.',
        intro: 'Landmarks are plain HTML (header, nav, main, footer): screen reader users jump between them like chapters. This library adds a skip link and a check for the common mistakes.',
        Showcase: LandmarksShowcase,
        styles: landmarksStyles,
    },
    {
        slug: 'link',
        name: 'Link',
        category: 'Navigation',
        tagline: 'Real links, with current, external and unavailable states.',
        intro: 'Always a real <a>: middle-click, “copy link” and the screen reader links list keep working. For actions, use a Button.',
        Showcase: LinkShowcase,
        styles: linkStyles,
    },
    {
        slug: 'menu',
        name: 'Menu',
        category: 'Actions',
        tagline: 'Menu buttons and menubars, with checkbox and radio items.',
        intro: 'A menu button. Arrow keys move, letters jump, Enter chooses, and Escape, Tab or a click anywhere else closes it. Menubar puts several in a row.',
        Showcase: MenuShowcase,
        styles: menuStyles,
    },
    {
        slug: 'meter',
        name: 'Meter',
        category: 'Feedback',
        tagline: 'A value within a known range, like storage or strength.',
        intro: 'A value within a known range, with low, high and optimum regions like the native <meter>. It sets a CSS variable and a data attribute, so any shape can show it.',
        Showcase: MeterShowcase,
        styles: meterStyles,
    },
    {
        slug: 'popover',
        name: 'Popover',
        category: 'Overlays',
        tagline: 'A non-modal panel that opens on click.',
        intro: 'A non-modal dialog that opens on click, for content with fields or buttons, which a tooltip can’t hold. The page stays usable; Escape, a press outside or tabbing out closes it.',
        Showcase: PopoverShowcase,
        styles: popoverStyles,
    },
    {
        slug: 'radio-group',
        name: 'Radio group',
        category: 'Forms',
        tagline: 'Pick one option from a set.',
        intro: 'Native radio inputs grouped under one label. Tab reaches the group once, and arrow keys move and select.',
        Showcase: RadioGroupShowcase,
        styles: radioGroupStyles,
    },
    {
        slug: 'slider',
        name: 'Slider',
        category: 'Forms',
        tagline: 'Pick a value, or a range, by dragging.',
        intro: 'One or more thumbs on a track, with arrow keys, Page Up and Down, Home and End. getValueText says the value in words.',
        Showcase: SliderShowcase,
        styles: sliderStyles,
    },
    {
        slug: 'switch',
        name: 'Switch',
        category: 'Forms',
        tagline: 'An on/off setting that takes effect at once.',
        intro: 'An on/off button with role="switch". Its state is in data-checked, on the switch and its thumb, so the look is all yours.',
        Showcase: SwitchShowcase,
        styles: switchStyles,
    },
    {
        slug: 'tabs',
        name: 'Tabs',
        category: 'Disclosure',
        tagline: 'One panel at a time, picked from a row of tabs.',
        intro: 'Tab to a tab, then use the arrow keys, Home and End. Automatic or manual activation, horizontal or vertical.',
        Showcase: TabsShowcase,
        styles: tabsStyles,
    },
    {
        slug: 'toggle-group',
        name: 'Toggle group',
        category: 'Actions',
        tagline: 'A row of toggle buttons, single or multiple.',
        intro: 'A row of toggle buttons that Tab reaches once. Arrow keys move focus, Space or Enter presses. Home and End jump to the ends.',
        Showcase: ToggleGroupShowcase,
        styles: toggleGroupStyles,
    },
    {
        slug: 'tooltip',
        name: 'Tooltip',
        category: 'Overlays',
        tagline: 'Short hints on hover and focus.',
        intro: 'Short, non-interactive hints that meet WCAG 1.4.13: you can move the pointer onto them, they stay until you leave, and Escape hides them without moving focus.',
        Showcase: TooltipShowcase,
        styles: tooltipStyles,
    },
    {
        slug: 'tree-view',
        name: 'Tree view',
        category: 'Collections',
        tagline: 'Nested items you can open, close and select.',
        intro: 'A hierarchy with one tab stop: arrow keys move, open and close, letters jump, and * opens every folder at that level.',
        Showcase: TreeViewShowcase,
        styles: treeViewStyles,
    },
]

export const categories: Category[] = ['Actions', 'Forms', 'Disclosure', 'Overlays', 'Navigation', 'Feedback', 'Collections']

export function findComponent(slug: string) {
    return components.find((c) => c.slug === slug)
}
