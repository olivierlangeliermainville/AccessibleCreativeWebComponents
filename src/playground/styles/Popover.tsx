import { Popover } from '../../components/Popover'
import { ring, type StyleDef } from './types'

function Bubble() {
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

function Glass() {
    return (
        <div className="min-h-72 rounded-2xl bg-[url('data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22%20width=%2240%22%20height=%2240%22%3E%3Ccircle%20cx=%2220%22%20cy=%2220%22%20r=%222%22%20fill=%22white%22%20opacity=%22.15%22/%3E%3C/svg%3E'),linear-gradient(135deg,var(--color-violet-700),var(--color-orange-500))] p-6">
            <Popover className="relative inline-block">
                <Popover.Trigger className={`cursor-pointer rounded-full border border-white/30 bg-white/15 px-4 py-2 font-medium backdrop-blur-md hover:bg-white/25 aria-expanded:bg-white/30 ${ring}`}>
                    Profile
                </Popover.Trigger>
                <Popover.Content className="absolute top-full left-0 z-10 mt-3 w-72 rounded-3xl border border-white/30 bg-white/15 p-5 shadow-2xl backdrop-blur-2xl focus:outline-none motion-safe:animate-fade-up">
                    <div className="flex items-center gap-3">
                        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-white/30 text-lg font-semibold">
                            AL
                        </span>
                        <div>
                            <Popover.Title className="font-semibold">Ada Lovelace</Popover.Title>
                            <p className="text-sm text-white/80">ada@example.com</p>
                        </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <button type="button" className={`flex-1 cursor-pointer rounded-full bg-white px-3 py-1.5 text-sm font-medium text-black ${ring}`}>
                            View profile
                        </button>
                        <Popover.Close className={`cursor-pointer rounded-full px-3 py-1.5 text-sm hover:bg-white/15 ${ring}`}>Close</Popover.Close>
                    </div>
                </Popover.Content>
            </Popover>
        </div>
    )
}

export const popoverStyles: StyleDef[] = [
    {
        slug: 'speech-bubble',
        name: 'Speech bubble',
        kind: 'look',
        summary: 'A light bubble with a tail that pops out of a help button.',
        technique: [
            'The tail is a ::before square, rotated 45° and tucked behind the top edge.',
            'The icon-only trigger has an aria-label; Popover.Title names the popover itself.',
            'It pops in from the top, where the tail points.',
        ],
        Demo: Bubble,
    },
    {
        slug: 'glass',
        name: 'Glass card',
        kind: 'look',
        summary: 'A frosted card over a colourful background, for profile and account menus.',
        technique: [
            'backdrop-blur-2xl on a white/15 background; the border is a brighter white so the edge stays visible.',
            'Text is white on a dark, blurred backdrop, which keeps the contrast up.',
        ],
        Demo: Glass,
    },
]
