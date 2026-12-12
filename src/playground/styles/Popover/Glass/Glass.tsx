import { Popover } from '../../../../components/Popover'
import { ring } from '../../types'

export function Glass() {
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
