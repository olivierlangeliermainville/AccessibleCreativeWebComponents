import type { StyleDef } from '../../types'
import { FaqCard } from './FaqCard'

export const faqCardStyle: StyleDef = {
    slug: 'faq-card',
    name: 'FAQ card',
    kind: 'motion',
    summary: 'Cards that tint when open, with a plus that morphs into a minus.',
    technique: [
        'The plus is two bars; the vertical one rotates and fades out.',
        'Each card is its own Disclosure, so several can be open. For one at a time, use Accordion.',
    ],
    Demo: FaqCard,
}
