import { useState, type ReactNode } from 'react'
import { Alert, announce } from '.'

function Demo({ title, description, props, children }: { title: string; description: string; props: string; children: ReactNode }) {
    return (
        <article>
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="mt-1 text-neutral-400">{description}</p>
            <code className="mt-2 block overflow-x-auto rounded bg-white/5 px-3 py-2 text-xs whitespace-pre text-emerald-300">{props}</code>
            <div className="mt-4">{children}</div>
        </article>
    )
}

const button = 'cursor-pointer rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200'

function FormDemo() {
    const [email, setEmail] = useState('')
    const [error, setError] = useState('')
    return (
        <form
            noValidate
            className="space-y-3"
            onSubmit={(e) => {
                e.preventDefault()
                setError(email.includes('@') ? '' : 'Enter an email address, like name@example.com.')
            }}
        >
            <label className="block">
                Email
                <input
                    className="mt-1 block w-72 rounded border border-white/20 bg-transparent px-3 py-2"
                    value={email}
                    aria-invalid={error ? true : undefined}
                    aria-describedby="email-error"
                    onChange={(e) => setEmail(e.target.value)}
                />
            </label>
            {/* Always mounted, so changing the text is what gets announced */}
            <Alert id="email-error" className="text-sm text-red-400">
                {error}
            </Alert>
            <button type="submit" className={button}>
                Subscribe
            </button>
        </form>
    )
}

function StatusDemo() {
    const [saved, setSaved] = useState<number | null>(null)
    return (
        <div className="flex items-center gap-3">
            <button type="button" className={button} onClick={() => setSaved((n) => (n ?? 0) + 1)}>
                Save
            </button>
            {saved !== null && (
                // Mounted with its message: the short delay makes sure it's still announced
                <Alert key={saved} politeness="polite" className="text-sm text-emerald-300">
                    Saved ({saved})
                </Alert>
            )}
        </div>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Alert showcase</h1>
                <p className="mt-2 text-neutral-400">
                    Messages that screen readers read out when they appear or change, without moving focus. Turn on a screen
                    reader to hear the difference; on screen they are just text.
                </p>
            </header>

            <Demo
                title="1. Form error (assertive)"
                description="The Alert stays mounted and its text changes on submit. role=alert interrupts, which suits errors."
                props={`<Alert id="email-error">{error}</Alert>`}
            >
                <FormDemo />
            </Demo>

            <Demo
                title="2. Status (polite)"
                description="Mounted with its message each time. role=status waits for the screen reader to finish what it's saying."
                props={`{saved && <Alert politeness="polite">Saved</Alert>}`}
            >
                <StatusDemo />
            </Demo>

            <Demo
                title="3. announce()"
                description="For messages with nothing on screen to show them. Pressing the same button twice reads it twice."
                props={`announce('Added to cart')\nannounce('Connection lost', { politeness: 'assertive' })`}
            >
                <div className="flex gap-3">
                    <button type="button" className={button} onClick={() => announce('Added to cart')}>
                        Add to cart
                    </button>
                    <button
                        type="button"
                        className="cursor-pointer rounded-md bg-white/10 px-4 py-2"
                        onClick={() => announce('Connection lost. Retrying…', { politeness: 'assertive' })}
                    >
                        Simulate an outage
                    </button>
                </div>
            </Demo>
        </div>
    )
}
