import { Dialog } from '../../components/Dialog'
import { ring, type StyleDef } from './types'

const primary = `cursor-pointer rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200 ${ring}`
const secondary = `cursor-pointer rounded-md bg-white/10 px-4 py-2 hover:bg-white/20 ${ring}`

// Enter with @starting-style (starting:), leave with allow-discrete so display waits for the fade
const motion =
    'transition-[opacity,scale,translate,display,overlay] transition-discrete motion-reduce:transition-none ' +
    'backdrop:transition-[opacity,backdrop-filter,display,overlay] backdrop:transition-discrete backdrop:duration-300 ' +
    'backdrop:opacity-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0'

function Sheet() {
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

function Zoom() {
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

export const dialogStyles: StyleDef[] = [
    {
        slug: 'bottom-sheet',
        name: 'Bottom sheet',
        kind: 'motion',
        summary: 'A sheet that slides up from the bottom of the screen, as on a phone.',
        technique: [
            'It is still a modal Dialog: focus is trapped, Escape closes it and focus goes back to the trigger.',
            'The slide is CSS only: starting:open: sets where it comes from, transition-discrete keeps it visible while it leaves.',
            'The grab handle is decoration and hidden from screen readers.',
        ],
        Demo: Sheet,
    },
    {
        slug: 'zoom-blur',
        name: 'Zoom and blur',
        kind: 'motion',
        summary: 'The dialog zooms in with a slight overshoot while the page behind it blurs.',
        technique: [
            'The blur is backdrop:backdrop-blur-md on the native ::backdrop.',
            'The overshoot is a cubic-bezier with a value above 1, not a JavaScript spring.',
            'motion-reduce turns both transitions off; the dialog then simply appears.',
        ],
        Demo: Zoom,
    },
]
