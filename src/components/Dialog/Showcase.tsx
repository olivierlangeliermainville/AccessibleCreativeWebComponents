import { useState, type ReactNode } from 'react'
import { Dialog } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4 flex flex-wrap items-center gap-3">{children}</div>
        </article>
    )
}

const button =
    'cursor-pointer rounded-md px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const primary = `${button} bg-white text-black hover:bg-neutral-200`
const secondary = `${button} bg-white/10 text-white hover:bg-white/20`
const danger = `${button} bg-red-600 text-white hover:bg-red-500`

// Enter and exit with CSS only: @starting-style (starting:) for the way in, allow-discrete
// (transition-discrete) so display and the top layer wait for the way out
const motion =
    'transition-[opacity,scale,translate,display,overlay] transition-discrete duration-200 ease-out motion-reduce:transition-none ' +
    'backdrop:transition-[opacity,display,overlay] backdrop:transition-discrete backdrop:duration-200 ' +
    'backdrop:bg-black/60 backdrop:opacity-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0'

const panel =
    `${motion} m-auto w-[min(32rem,calc(100%-2rem))] rounded-xl border border-white/10 bg-neutral-900 p-6 text-neutral-100 shadow-2xl ` +
    'opacity-0 scale-95 open:opacity-100 open:scale-100 starting:open:opacity-0 starting:open:scale-95'

const drawer =
    `${motion} my-0 ms-auto me-0 h-dvh max-h-none w-96 max-w-[85vw] border-s border-white/10 bg-neutral-900 p-6 text-neutral-100 ` +
    'translate-x-full open:translate-x-0 starting:open:translate-x-full rtl:-translate-x-full rtl:open:translate-x-0'

const field = 'mt-1 block w-full rounded border border-white/20 bg-transparent px-3 py-2'

function ProfileDemo() {
    const [name, setName] = useState('Ada Lovelace')
    const [draft, setDraft] = useState(name)
    return (
        <Dialog onOpenChange={(open) => open && setDraft(name)}>
            <Dialog.Trigger className={primary}>Edit profile</Dialog.Trigger>
            <Dialog.Content className={panel}>
                <Dialog.Title className="text-lg font-semibold">Edit profile</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-neutral-400">Changes are saved when you press Save.</Dialog.Description>
                <label className="mt-4 block text-sm">
                    Name
                    <input className={field} value={draft} onChange={(e) => setDraft(e.target.value)} />
                </label>
                <div className="mt-6 flex justify-end gap-2">
                    <Dialog.Close className={secondary}>Cancel</Dialog.Close>
                    <Dialog.Close className={primary} onClick={() => setName(draft)}>
                        Save
                    </Dialog.Close>
                </div>
            </Dialog.Content>
            <span className="text-neutral-400">Name: {name}</span>
        </Dialog>
    )
}

function ConfirmDemo() {
    const [files, setFiles] = useState(3)
    return (
        <Dialog>
            <Dialog.Trigger className={danger} disabled={files === 0}>
                Delete a file
            </Dialog.Trigger>
            <Dialog.Content role="alertdialog" className={panel}>
                <Dialog.Title className="text-lg font-semibold">Delete this file?</Dialog.Title>
                <Dialog.Description className="mt-1 text-sm text-neutral-400">You can't undo this.</Dialog.Description>
                <div className="mt-6 flex justify-end gap-2">
                    {/* The safe choice gets focus, so a quick Enter doesn't delete anything */}
                    <Dialog.Close className={secondary} data-autofocus>
                        Keep it
                    </Dialog.Close>
                    <Dialog.Close className={danger} onClick={() => setFiles((n) => n - 1)}>
                        Delete
                    </Dialog.Close>
                </div>
            </Dialog.Content>
            <span className="text-neutral-400">{files} files left</span>
        </Dialog>
    )
}

function DrawerDemo() {
    return (
        <Dialog>
            <Dialog.Trigger className={secondary}>Open cart</Dialog.Trigger>
            <Dialog.Content className={drawer}>
                <div className="flex items-start justify-between">
                    <Dialog.Title className="text-lg font-semibold">Your cart</Dialog.Title>
                    <Dialog.Close aria-label="Close cart" className="cursor-pointer rounded px-2 text-xl hover:bg-white/10">
                        ✕
                    </Dialog.Close>
                </div>
                <ul className="mt-4 space-y-3 text-neutral-300">
                    <li>Ceramic mug × 2</li>
                    <li>Linen tote</li>
                </ul>
                {/* Inside a drawer, the nested confirm stacks on top; Escape closes one at a time */}
                <Dialog>
                    <Dialog.Trigger className={`${primary} mt-6 w-full`}>Checkout</Dialog.Trigger>
                    <Dialog.Content role="alertdialog" className={panel}>
                        <Dialog.Title className="text-lg font-semibold">Place order?</Dialog.Title>
                        <div className="mt-6 flex justify-end gap-2">
                            <Dialog.Close className={secondary}>Back to cart</Dialog.Close>
                            <Dialog.Close className={primary}>Place order</Dialog.Close>
                        </div>
                    </Dialog.Content>
                </Dialog>
            </Dialog.Content>
        </Dialog>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Dialog showcase</h1>
                <p className="mt-2 text-neutral-400">
                    A native <code>&lt;dialog&gt;</code> opened with showModal(): the rest of the page is inert, focus moves in and
                    comes back to the trigger, the page stops scrolling, and Escape closes it.
                </p>
            </header>

            <Demo
                title="1. Dialog"
                description="Focus goes to the first field. Escape, Cancel or a click on the backdrop closes it."
                props={`<Dialog>\n  <Dialog.Trigger /> <Dialog.Content> <Dialog.Title /> <Dialog.Description /> <Dialog.Close />`}
            >
                <ProfileDemo />
            </Demo>

            <Demo
                title="2. Confirm (alertdialog)"
                description={'role="alertdialog" for interruptions that need an answer. The backdrop no longer closes it, and data-autofocus puts focus on the safe button.'}
                props={`<Dialog.Content role="alertdialog">\n  <Dialog.Close data-autofocus>Keep it</Dialog.Close>`}
            >
                <ConfirmDemo />
            </Demo>

            <Demo
                title="3. Drawer"
                description="The same Dialog, styled to slide in from the side with CSS only (@starting-style). It flips in right-to-left pages, and a confirm can open on top of it."
                props={`<Dialog.Content className="ms-auto h-dvh translate-x-full open:translate-x-0 starting:open:translate-x-full …">`}
            >
                <DrawerDemo />
            </Demo>
        </div>
    )
}
