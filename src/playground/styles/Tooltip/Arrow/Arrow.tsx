import { Tooltip } from '../../../../components/Tooltip'
import { ring } from '../../types'

export function Arrow() {
    return (
        <div className="pt-14">
            <Tooltip className="relative inline-flex" closeDelay={200}>
                <Tooltip.Trigger className={`cursor-pointer rounded-md border border-violet-400/50 px-4 py-2 text-violet-100 hover:bg-violet-400/10 ${ring}`}>
                    Annual billing
                </Tooltip.Trigger>
                {/* pb-3 rather than a margin, so the pointer can travel onto the tip without leaving it */}
                <Tooltip.Content className="absolute bottom-full left-1/2 z-10 w-56 -translate-x-1/2 pb-3 motion-safe:animate-pop-in">
                    <span className="relative block rounded-lg bg-violet-600 px-3 py-2 text-sm text-white shadow-xl after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-8 after:border-transparent after:border-t-violet-600">
                        Pay for 12 months up front and get two of them free.
                    </span>
                </Tooltip.Content>
            </Tooltip>
        </div>
    )
}
