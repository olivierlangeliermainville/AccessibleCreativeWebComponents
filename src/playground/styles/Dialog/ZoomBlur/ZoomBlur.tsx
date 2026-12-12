import { Dialog } from '../../../../components/Dialog'
import { primary, secondary, motion } from '../shared'

export function ZoomBlur() {
    return (
        <Dialog>
            <Dialog.Trigger className={primary}>Upgrade plan</Dialog.Trigger>
            <Dialog.Content
                className={
                    `${motion} duration-300 ease-[cubic-bezier(0.2,0.9,0.3,1.2)] backdrop:bg-indigo-950/40 backdrop:backdrop-blur-md ` +
                    'm-auto w-[min(26rem,calc(100%-2rem))] rounded-3xl border border-white/15 bg-neutral-900/90 p-8 text-center text-neutral-100 shadow-2xl ' +
                    'scale-75 opacity-0 open:scale-100 open:opacity-100 starting:open:scale-75 starting:open:opacity-0'
                }
            >
                <div aria-hidden="true" className="mx-auto grid size-14 place-items-center rounded-2xl bg-linear-to-br from-indigo-400 to-fuchsia-500 text-2xl">
                    ★
                </div>
                <Dialog.Title className="mt-4 text-xl font-semibold">Go Pro</Dialog.Title>
                <Dialog.Description className="mt-2 text-neutral-400">Unlimited projects and priority support for $12 a month.</Dialog.Description>
                <div className="mt-6 flex justify-center gap-2">
                    <Dialog.Close className={secondary}>Not now</Dialog.Close>
                    <Dialog.Close className={primary}>Upgrade</Dialog.Close>
                </div>
            </Dialog.Content>
        </Dialog>
    )
}
