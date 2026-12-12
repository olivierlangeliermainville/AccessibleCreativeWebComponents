import { useEffect, useState } from 'react'
import { Alert } from '../../components/Alert'
import { ring, type StyleDef } from './types'

const button = `cursor-pointer rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200 ${ring}`

type Toast = { id: number; text: string }

function Toasts() {
    const [toasts, setToasts] = useState<Toast[]>([])
    const [count, setCount] = useState(0)

    // Each toast leaves after five seconds; the newest stays on top
    useEffect(() => {
        if (toasts.length === 0) return
        const timer = setTimeout(() => setToasts((list) => list.slice(1)), 5000)
        return () => clearTimeout(timer)
    }, [toasts])

    const add = () => {
        const id = count + 1
        setCount(id)
        setToasts((list) => [...list, { id, text: `Draft ${id} saved` }].slice(-3))
    }

    return (
        <div className="relative min-h-56">
            <button type="button" className={button} onClick={add}>
                Save draft
            </button>
            <ol className="absolute end-0 bottom-0 flex w-72 flex-col gap-2">
                {toasts.map((toast) => (
                    <li key={toast.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-neutral-800 px-4 py-3 shadow-xl motion-safe:animate-toast-in">
                        <Alert politeness="polite" className="flex items-center gap-2 text-sm">
                            <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-emerald-400 text-xs text-black">
                                ✓
                            </span>
                            {toast.text}
                        </Alert>
                        <button
                            type="button"
                            aria-label={`Dismiss: ${toast.text}`}
                            className={`cursor-pointer rounded px-1 text-neutral-400 hover:text-white ${ring}`}
                            onClick={() => setToasts((list) => list.filter((t) => t.id !== toast.id))}
                        >
                            ✕
                        </button>
                    </li>
                ))}
            </ol>
        </div>
    )
}

function Banner() {
    const [code, setCode] = useState('')
    const [attempt, setAttempt] = useState(0)
    const [error, setError] = useState('')

    return (
        <form
            noValidate
            className="max-w-sm space-y-3"
            onSubmit={(event) => {
                event.preventDefault()
                setAttempt((n) => n + 1)
                setError(/^\d{6}$/.test(code) ? '' : 'The code is the 6 digits we sent you by text message.')
            }}
        >
            <label className="block text-sm">
                Verification code
                <input
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    aria-invalid={error ? true : undefined}
                    aria-describedby="code-error"
                    onChange={(event) => setCode(event.target.value)}
                    className="mt-1 block w-full rounded border border-white/20 bg-transparent px-3 py-2 tracking-widest aria-invalid:border-rose-400"
                />
            </label>
            {/* The id stays put for aria-describedby; the key remounts it so the shake replays on every failed try */}
            <div id="code-error">
                {error && (
                    <Alert
                        key={attempt}
                        className="flex gap-3 rounded-lg border-s-4 border-rose-400 bg-rose-400/10 px-4 py-3 text-sm text-rose-100 motion-safe:animate-shake"
                    >
                        <span aria-hidden="true" className="font-bold text-rose-300">
                            !
                        </span>
                        {error}
                    </Alert>
                )}
            </div>
            <button type="submit" className={button}>
                Verify
            </button>
        </form>
    )
}

export const alertStyles: StyleDef[] = [
    {
        slug: 'toasts',
        name: 'Toasts',
        kind: 'motion',
        summary: 'Polite status toasts that spring up from the bottom and leave on their own. Each can also be dismissed.',
        technique: [
            'Each toast is mounted with its message as a polite Alert, so screen readers read it once without interrupting.',
            'The dismiss button sits beside the Alert, not inside it, so it is not read as part of the message.',
            'No more than three at a time, and none disappears before five seconds.',
        ],
        Demo: Toasts,
    },
    {
        slug: 'error-banner',
        name: 'Error banner',
        kind: 'look',
        summary: 'A form error with a coloured edge that shakes a little on each failed try. Try submitting an empty field.',
        technique: [
            'A key that changes on each submit remounts the Alert, so the message is announced again and the shake replays.',
            'The field points at the message with aria-describedby and is marked aria-invalid.',
            'The colour is backed by an icon and text, never colour alone.',
        ],
        Demo: Banner,
    },
]
