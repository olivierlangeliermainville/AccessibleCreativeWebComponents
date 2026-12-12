import { useState, type ReactNode } from 'react'
import { RadioGroup } from '.'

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

const dot =
    'size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-white/50 data-[state=checked]:border-[6px] data-[state=checked]:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

const plans = [
    { value: 'hobby', name: 'Hobby', price: 'Free', detail: 'One project, community support' },
    { value: 'pro', name: 'Pro', price: '$12/mo', detail: 'Unlimited projects, email support' },
    { value: 'team', name: 'Team', price: '$40/mo', detail: 'Shared workspaces, SSO' },
]

export function Showcase() {
    const [plan, setPlan] = useState<string | null>('pro')

    return (
        <div className="space-y-12">
            <Demo
                title="Shipping speed"
                description="Native radios: Tab reaches the chosen one, arrow keys move and choose, the disabled option is skipped."
                props={`<RadioGroup defaultValue="standard" name="shipping">
  <RadioGroup.Label>Shipping speed</RadioGroup.Label>
  <label><RadioGroup.Item value="standard" /> Standard</label>
</RadioGroup>`}
            >
                <RadioGroup defaultValue="standard" name="shipping" className="space-y-2">
                    <RadioGroup.Label className="font-medium">Shipping speed</RadioGroup.Label>
                    {[
                        ['standard', 'Standard, 5 to 7 days'],
                        ['express', 'Express, 2 days'],
                        ['overnight', 'Overnight (not available in your area)', true],
                    ].map(([value, label, disabled]) => (
                        <label key={value as string} className={`flex items-center gap-3 ${disabled ? 'text-neutral-500' : 'cursor-pointer'}`}>
                            <RadioGroup.Item value={value as string} disabled={Boolean(disabled)} className={dot} />
                            {label}
                        </label>
                    ))}
                </RadioGroup>
            </Demo>

            <Demo
                title="Cards"
                description="The radio stays a real input inside each card's label; the card is styled from it with has-[:checked]. The price and details are part of the label, so they are read with each option."
                props={`<RadioGroup value={plan} onValueChange={setPlan} aria-label="Plan">`}
            >
                <RadioGroup value={plan} onValueChange={setPlan} aria-label="Plan" className="grid gap-3 sm:grid-cols-3">
                    {plans.map((p) => (
                        <label
                            key={p.value}
                            className="flex cursor-pointer gap-3 rounded-lg border border-white/20 p-4 has-[:checked]:border-emerald-400 has-[:checked]:bg-emerald-400/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-white"
                        >
                            <RadioGroup.Item value={p.value} className="sr-only" />
                            <span>
                                <span className="block font-medium">{p.name}</span>
                                <span className="block text-emerald-300">{p.price}</span>
                                <span className="block text-sm text-neutral-400">{p.detail}</span>
                            </span>
                        </label>
                    ))}
                </RadioGroup>
                <p className="mt-3 text-neutral-400">Selected plan: {plan}</p>
            </Demo>
        </div>
    )
}
