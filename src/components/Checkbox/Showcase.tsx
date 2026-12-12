import { useState, type ReactNode } from 'react'
import { Checkbox, groupChecked } from '.'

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

// The native box, restyled: appearance-none plus data-state. The icons are siblings, shown with peer-data
const box =
    'peer size-5 shrink-0 cursor-pointer appearance-none rounded border border-white/50 bg-transparent data-[state=checked]:border-emerald-400 data-[state=checked]:bg-emerald-500 data-[state=mixed]:border-emerald-400 data-[state=mixed]:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function Box(props: React.ComponentProps<typeof Checkbox>) {
    return (
        <span className="relative inline-flex size-5">
            <Checkbox className={box} {...props} />
            <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute inset-0 hidden text-black peer-data-[state=checked]:block">
                <path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <svg aria-hidden="true" viewBox="0 0 20 20" className="pointer-events-none absolute inset-0 hidden text-black peer-data-[state=mixed]:block">
                <path d="M5.5 10h9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
        </span>
    )
}

const sauces = ['Lettuce', 'Tomato', 'Mustard', 'Sprouts']

export function Showcase() {
    const [values, setValues] = useState([true, false, true, false])
    const [sent, setSent] = useState<string | null>(null)

    return (
        <div className="space-y-12">
            <Demo
                title="All, some or none"
                description="The parent is mixed when some children are checked. Clicking it checks them all, then clears them all. aria-controls points at the group it drives."
                props={`<Checkbox checked={groupChecked(values)} onCheckedChange={(on) => setValues(values.map(() => on))} />`}
            >
                <fieldset>
                    <legend className="font-medium">Sandwich condiments</legend>
                    <label className="mt-3 flex cursor-pointer items-center gap-3">
                        <Box checked={groupChecked(values)} onCheckedChange={(on) => setValues(values.map(() => on))} aria-controls="condiments" />
                        All condiments
                    </label>
                    <div id="condiments" className="mt-2 space-y-2 ps-8">
                        {sauces.map((name, i) => (
                            <label key={name} className="flex cursor-pointer items-center gap-3">
                                <Box checked={values[i]} onCheckedChange={(on) => setValues(values.map((v, j) => (j === i ? on : v)))} />
                                {name}
                            </label>
                        ))}
                    </div>
                </fieldset>
            </Demo>

            <Demo
                title="In a form"
                description="It is a real checkbox: labels, Space, required, name and value all work as usual."
                props={`<label><Checkbox name="terms" value="accepted" required /> I accept the terms</label>`}
            >
                <form
                    aria-label="Sign up"
                    onSubmit={(event) => {
                        event.preventDefault()
                        setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
                    }}
                    className="space-y-2"
                >
                    <label className="flex cursor-pointer items-center gap-3">
                        <Box name="terms" value="accepted" required />I accept the terms
                    </label>
                    <label className="flex cursor-pointer items-center gap-3">
                        <Box name="updates" value="yes" defaultChecked />
                        Send me product updates
                    </label>
                    <label className="flex items-center gap-3 text-neutral-500">
                        <Box disabled defaultChecked />
                        Security emails (always on)
                    </label>
                    <button type="submit" className="mt-2 cursor-pointer rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200">
                        Sign up
                    </button>
                    {sent && <p className="font-mono text-sm text-emerald-300">{sent}</p>}
                </form>
            </Demo>
        </div>
    )
}
