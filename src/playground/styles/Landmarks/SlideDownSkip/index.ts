import type { StyleDef } from '../../types'
import { SlideDownSkip } from './SlideDownSkip'

export const slideDownSkipStyle: StyleDef = {
    slug: 'slide-down-skip',
    name: 'Slide-down skip link',
    kind: 'motion',
    summary: 'A skip link that drops into view when it gets focus. Press the button, then Tab.',
    technique: [
        'hideUntilFocused={false} keeps it rendered so it can move; it waits above the box instead of being clipped.',
        'It stays in the accessibility tree the whole time, as a skip link should.',
        'Following it moves focus to the content, not only the scroll position.',
    ],
    Demo: SlideDownSkip,
}
