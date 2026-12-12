import { useState, type ReactNode } from 'react'
import { Switch } from '.'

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

const track =
    'group relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border border-white/40 bg-white/10 transition-colors data-[checked]:border-emerald-400 data-[checked]:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
const thumb = 'ms-0.5 size-5 rounded-full bg-white shadow transition-transform data-[checked]:translate-x-5 rtl:data-[checked]:-translate-x-5'

function Row({ id, label, hint, ...props }: { id: string; label: string; hint?: string } & React.ComponentProps<typeof Switch>) {
    return (
        <div className="flex max-w-sm items-center justify-between gap-4 py-2">
            <div>
                <label htmlFor={id}>{label}</label>
                {hint && (
                    <p id={`${id}-hint`} className="text-sm text-neutral-400">
                        {hint}
                    </p>
                )}
            </div>
            <Switch id={id} aria-describedby={hint ? `${id}-hint` : undefined} className={track} {...props}>
                <Switch.Thumb className={thumb} />
            </Switch>
        </div>
    )
}

export function Showcase() {
    const [dark, setDark] = useState(true)
    const [sent, setSent] = useState<string | null>(null)

    return (
        <div className="space-y-12">
            <Demo
                title="Settings list"
                description="Each switch is named by a <label htmlFor>; clicking the label toggles it too. The hint is linked with aria-describedby."
                props={`<label htmlFor="wifi">Wi-Fi</label>
<Switch id="wifi" defaultChecked>
  <Switch.Thumb className="data-[checked]:translate-x-5" />
</Switch>`}
            >
                <Row id="wifi" label="Wi-Fi" defaultChecked />
                <Row id="bluetooth" label="Bluetooth" hint="Nearby devices can find this computer." />
                <Row id="airplane" label="Airplane mode" hint="Managed by your organization." disabled />
            </Demo>

            <Demo
                title="Controlled"
                description="The change applies at once: that is what makes it a switch rather than a checkbox."
                props={`<Switch checked={dark} onCheckedChange={setDark} aria-label="Dark mode" />`}
            >
                <div className="flex items-center gap-3">
                    <Switch checked={dark} onCheckedChange={setDark} aria-label="Dark mode" className={track}>
                        <Switch.Thumb className={thumb} />
                    </Switch>
                    <span aria-hidden="true">Dark mode</span>
                </div>
                <div className={`mt-3 max-w-sm rounded-lg p-4 transition-colors ${dark ? 'bg-neutral-800 text-white' : 'bg-neutral-100 text-black'}`}>
                    Preview in {dark ? 'dark' : 'light'} mode
                </div>
            </Demo>

            <Demo
                title="In a form"
                description="With a name, the switch is submitted like a checkbox: name=value while on, nothing while off."
                props={`<Switch name="newsletter" value="yes" />`}
            >
                <form
                    aria-label="Preferences"
                    onSubmit={(event) => {
                        event.preventDefault()
                        setSent(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))))
                    }}
                >
                    <Row id="newsletter" label="Monthly newsletter" name="newsletter" value="yes" />
                    <button type="submit" className="mt-2 cursor-pointer rounded-md bg-white px-4 py-2 font-medium text-black hover:bg-neutral-200">
                        Save
                    </button>
                    {sent && <p className="mt-2 font-mono text-sm text-emerald-300">{sent}</p>}
                </form>
            </Demo>
        </div>
    )
}
