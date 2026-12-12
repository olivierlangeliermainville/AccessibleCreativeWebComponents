import { useEffect, useState } from 'react'
import { Alert } from '../../../../components/Alert'
import { ring } from '../../types'
import { button } from '../shared'

type Toast = { id: number; text: string }

export function Toasts() {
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
