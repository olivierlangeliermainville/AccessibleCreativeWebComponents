import { Popover } from '../../../../components/Popover'
import { ring } from '../../types'

export function SpeechBubble() {
    return (
        <div className="min-h-60">
            <Popover className="relative inline-block">
                <Popover.Trigger className={`grid size-10 cursor-pointer place-items-center rounded-full bg-sky-500 font-bold text-black hover:bg-sky-400 ${ring}`} aria-label="About this chart">
                    ?
                </Popover.Trigger>
                {/* The tail is a rotated square behind the bubble */}
                <Popover.Content className="absolute top-full left-1/2 z-10 mt-3 w-64 -translate-x-1/2 origin-top rounded-2xl bg-sky-100 p-4 text-sky-950 shadow-xl before:absolute before:-top-1.5 before:left-1/2 before:size-3 before:-translate-x-1/2 before:rotate-45 before:bg-sky-100 focus:outline-none motion-safe:animate-pop-in">
                    <Popover.Title className="font-semibold">Reading this chart</Popover.Title>
                    <p className="mt-1 text-sm">Each bar is one week. The dashed line is the target you set in Settings.</p>
                    <Popover.Close className="mt-3 cursor-pointer rounded-full bg-sky-950 px-3 py-1 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-950">
                        Got it
                    </Popover.Close>
                </Popover.Content>
            </Popover>
        </div>
    )
}
