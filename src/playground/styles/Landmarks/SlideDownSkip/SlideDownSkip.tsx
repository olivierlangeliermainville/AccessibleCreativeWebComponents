import { SkipLink } from '../../../../components/Landmarks'
import { ring } from '../../types'
import { MiniPage } from '../shared'

function Start() {
    return (
        <button type="button" className={`mb-4 cursor-pointer rounded-md bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20 ${ring}`}>
            Start here, then press Tab
        </button>
    )
}

export function SlideDownSkip() {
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
