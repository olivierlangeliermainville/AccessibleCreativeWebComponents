import { useState, type ReactNode } from 'react'
import { Button, ToggleButton, type ButtonProps } from '.'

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

// Shared base: every state is styled from data attributes
const base =
    'inline-flex cursor-pointer items-center gap-2 rounded-md px-4 py-2 font-medium transition ' +
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ' +
    'disabled:cursor-not-allowed disabled:opacity-40 ' +
    'aria-disabled:cursor-not-allowed aria-disabled:opacity-40 ' +
    'data-[loading]:cursor-progress data-[loading]:opacity-100'

// A recipe: how you'd wrap Button once in your app with your own variants
const variants = {
    primary: 'bg-white text-black hover:bg-neutral-200',
    secondary: 'bg-white/10 text-white hover:bg-white/20',
    ghost: 'text-white hover:bg-white/10',
    danger: 'bg-red-600 text-white hover:bg-red-500',
}
const sizes = { sm: 'text-sm px-3 py-1.5', md: '', lg: 'text-lg px-6 py-3' }

function AppButton({
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}: Omit<ButtonProps, 'className'> & { variant?: keyof typeof variants; size?: keyof typeof sizes; className?: string }) {
    return <Button {...props} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} />
}

function Spinner() {
    return <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
}

function LoadingDemo() {
    const [loading, setLoading] = useState(false)
    const save = () => {
        setLoading(true)
        setTimeout(() => setLoading(false), 2000)
    }
    return (
        <AppButton loading={loading} loadingLabel="Saving…" onClick={save}>
            {({ loading }) => (
                <>
                    {loading && <Spinner />}
                    Save
                </>
            )}
        </AppButton>
    )
}

function ControlledToggle() {
    const [muted, setMuted] = useState(false)
    return (
        <>
            <ToggleButton
                pressed={muted}
                onPressedChange={setMuted}
                className={`${base} ${variants.secondary} aria-pressed:bg-white aria-pressed:text-black`}
            >
                Mute
            </ToggleButton>
            <span className="text-sm text-neutral-400">muted: {String(muted)}</span>
        </>
    )
}

export function Showcase() {
    return (
        <div className="space-y-20">
            <header>
                <h1 className="text-3xl font-bold">Button showcase</h1>
                <p className="mt-2 text-neutral-400">
                    <code>&lt;Button&gt;</code> ships no styles. Style it with <code>className</code>, data attributes, or
                    functions that receive its state.
                </p>
            </header>

            <Demo
                title="1. Unstyled"
                description="A real <button type=&quot;button&quot;>. Enter and Space work natively."
                props={`<Button>Click me</Button>`}
            >
                <Button>Click me</Button>
            </Demo>

            <Demo
                title="2. Your own variants"
                description="Wrap Button once with your design system's classes. Everything else passes through."
                props={`<AppButton variant="danger" size="lg">Delete</AppButton>`}
            >
                <AppButton>Primary</AppButton>
                <AppButton variant="secondary">Secondary</AppButton>
                <AppButton variant="ghost">Ghost</AppButton>
                <AppButton variant="danger">Danger</AppButton>
                <AppButton size="sm">Small</AppButton>
                <AppButton size="lg">Large</AppButton>
            </Demo>

            <Demo
                title="3. Disabled"
                description="disabled removes it from the tab order. focusableWhenDisabled keeps it reachable with aria-disabled, so you can explain why. Try Tab."
                props={`<Button disabled />\n<Button disabled focusableWhenDisabled aria-describedby="why" />`}
            >
                <AppButton disabled>Disabled</AppButton>
                <AppButton disabled focusableWhenDisabled aria-describedby="publish-why">
                    Publish
                </AppButton>
                <span id="publish-why" className="text-sm text-neutral-400">
                    Add a title before publishing.
                </span>
            </Demo>

            <Demo
                title="4. Loading"
                description="Keeps focus, blocks clicks, sets aria-busy, and announces loadingLabel to screen readers."
                props={`<Button loading={loading} loadingLabel="Saving…">\n  {({ loading }) => <>{loading && <Spinner />} Save</>}\n</Button>`}
            >
                <LoadingDemo />
            </Demo>

            <Demo
                title="5. Icon only"
                description="Give it an aria-label and hide the icon. In development, a button with no name logs a warning."
                props={`<Button aria-label="Close"><svg aria-hidden="true" /></Button>`}
            >
                <AppButton variant="secondary" aria-label="Close" className="px-2">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </AppButton>
            </Demo>

            <Demo
                title="6. Styling from state"
                description="className, style and children can be functions of { disabled, loading, pressed }."
                props={`<ToggleButton className={({ pressed }) => pressed ? 'bg-amber-400' : 'bg-white/10'}>`}
            >
                <ToggleButton
                    className={({ pressed }) =>
                        `${base} ${pressed ? 'bg-amber-400 text-black' : 'bg-white/10 text-white hover:bg-white/20'}`
                    }
                >
                    {({ pressed }) => (
                        <>
                            <span aria-hidden="true">{pressed ? '★' : '☆'}</span>
                            Favourite
                        </>
                    )}
                </ToggleButton>
            </Demo>

            <Demo
                title="7. Toggle (controlled)"
                description="aria-pressed tells screen readers it's on or off, so the label stays the same."
                props={`<ToggleButton pressed={muted} onPressedChange={setMuted}>Mute</ToggleButton>`}
            >
                <ControlledToggle />
            </Demo>
        </div>
    )
}
