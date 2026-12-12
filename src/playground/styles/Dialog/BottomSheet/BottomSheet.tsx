import { Dialog } from '../../../../components/Dialog'
import { ring } from '../../types'
import { primary, secondary, motion } from '../shared'

export function BottomSheet() {
    return (
        <Dialog>
            <Dialog.Trigger className={primary}>Share photo</Dialog.Trigger>
            <Dialog.Content
                className={
                    `${motion} duration-300 ease-out backdrop:bg-black/60 ` +
                    'mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-lg rounded-t-3xl border border-b-0 border-white/10 bg-neutral-900 p-6 pt-3 text-neutral-100 ' +
                    'translate-y-full open:translate-y-0 starting:open:translate-y-full'
                }
            >
                <div aria-hidden="true" className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/20" />
                <Dialog.Title className="text-lg font-semibold">Share photo</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-neutral-400">Choose where to send it.</Dialog.Description>
                <ul className="mt-5 grid grid-cols-4 gap-3 text-center text-sm">
                    {['Messages', 'Mail', 'Copy link', 'Save'].map((target) => (
                        <li key={target}>
                            <Dialog.Close className={`flex w-full cursor-pointer flex-col items-center gap-2 rounded-xl p-2 hover:bg-white/5 ${ring}`}>
                                <span aria-hidden="true" className="size-12 rounded-2xl bg-white/10" />
                                {target}
                            </Dialog.Close>
                        </li>
                    ))}
                </ul>
                <Dialog.Close className={`${secondary} mt-6 w-full`}>Cancel</Dialog.Close>
            </Dialog.Content>
        </Dialog>
    )
}
