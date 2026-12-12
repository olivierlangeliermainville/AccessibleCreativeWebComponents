import { useState } from 'react'
import { Alert } from '../../../../components/Alert'
import { button } from '../shared'

export function ErrorBanner() {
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
