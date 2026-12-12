import { SkipLink } from '../../components/Landmarks'
import { ring, type StyleDef } from './types'

// A small page inside the demo: a button to start from, a header full of links, then the content
function MiniPage({ id, skip }: { id: string; skip: React.ReactNode }) {
    return (
        <div className="relative overflow-hidden rounded-xl border border-white/10">
            {skip}
            <div className="flex flex-wrap items-center gap-4 border-b border-white/10 bg-white/5 px-5 py-4 text-sm">
                <span className="font-semibold">Studio</span>
                {['Work', 'Services', 'Journal', 'Careers', 'Contact'].map((label) => (
                    <a key={label} href={`#${id}`} className={`text-neutral-300 hover:text-white ${ring}`}>
                        {label}
                    </a>
                ))}
            </div>
            <div id={id} tabIndex={-1} className="p-5 focus:outline-none">
                <p className="text-neutral-300">The content starts here. The skip link brought focus straight to it.</p>
            </div>
        </div>
    )
}

function Start() {
    return (
        <button type="button" className={`mb-4 cursor-pointer rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20 ${ring}`}>
            Start here, then press Tab
        </button>
    )
}

function SlideDown() {
    return (
        <>
            <Start />
            <MiniPage
                id="slide-target"
                skip={
                    // Always rendered and in the Tab order, just parked above the box until it has focus
                    <SkipLink
                        href="#slide-target"
                        hideUntilFocused={false}
                        className="absolute start-1/2 top-2 z-10 -translate-x-1/2 -translate-y-[200%] rounded-full bg-amber-300 px-4 py-2 text-sm font-semibold text-black shadow-lg transition-transform duration-200 focus:translate-y-0 focus:outline-2 focus:outline-offset-2 focus:outline-white motion-reduce:transition-none rtl:translate-x-1/2"
                    >
                        Skip to content
                    </SkipLink>
                }
            />
        </>
    )
}

function Bar() {
    return (
        <MiniPage
            id="bar-target"
            skip={
                <div className="flex justify-end gap-4 bg-black px-5 py-1.5 text-xs">
                    <SkipLink href="#bar-target" hideUntilFocused={false} className={`text-neutral-400 underline-offset-2 hover:text-white hover:underline ${ring}`}>
                        Skip to content
                    </SkipLink>
                    <a href="#bar-target" className={`text-neutral-400 underline-offset-2 hover:text-white hover:underline ${ring}`}>
                        Accessibility statement
                    </a>
                </div>
            }
        />
    )
}

export const landmarksStyles: StyleDef[] = [
    {
        slug: 'slide-down-skip',
        name: 'Slide-down skip link',
        kind: 'motion',
        summary: 'A skip link that drops into view when it gets focus. Press the button, then Tab.',
        technique: [
            'hideUntilFocused={false} keeps it rendered so it can move; it waits above the box instead of being clipped.',
            'It stays in the accessibility tree the whole time, as a skip link should.',
            'Following it moves focus to the content, not only the scroll position.',
        ],
        Demo: SlideDown,
    },
    {
        slug: 'utility-bar',
        name: 'Utility bar',
        kind: 'look',
        summary: 'A skip link that is always visible, in a thin bar above the header. Helpful to people who use a keyboard but no screen reader.',
        technique: [
            'hideUntilFocused={false} turns off the hiding entirely.',
            'Sighted keyboard users see it before they start tabbing, so they know it is there.',
        ],
        Demo: Bar,
    },
]
