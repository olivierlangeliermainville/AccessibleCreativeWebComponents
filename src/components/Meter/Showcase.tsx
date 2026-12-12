import { useState, type ReactNode } from 'react'
import { Meter } from '.'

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
const track = 'mt-2 h-2 overflow-hidden rounded-full bg-white/10'
const fill = 'h-full bg-emerald-400 transition-[width] group-data-[level=suboptimum]:bg-amber-400 group-data-[level=poor]:bg-red-500'

const strengths = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']

function strength(password: string) {
    let score = 0
    if (password.length >= 8) score++
    if (password.length >= 12) score++
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password) || /\d/.test(password)) score++
    return password.length === 0 ? 0 : score
}

export function Showcase() {
    const [used, setUsed] = useState(62)
    const [password, setPassword] = useState('')
    const score = strength(password)

    return (
        <div className="space-y-12">
            <Demo
                title="Storage"
                description="Lower is better (optimum 0): green below 70, amber up to 90, red above. The colour comes from data-level; the text says the same thing for people who can't see it."
                props={`<Meter value={used} low={70} high={90} optimum={0} valueText={\`\${used} of 100 GB used\`}>
  <Meter.Label>Storage</Meter.Label> <Meter.Value />
  <Meter.Indicator className="group-data-[level=poor]:bg-red-500" />
</Meter>`}
            >
                <Meter value={used} low={70} high={90} optimum={0} valueText={`${used} of 100 GB used`} className="group max-w-sm">
                    <div className="flex justify-between text-sm">
                        <Meter.Label>Storage</Meter.Label>
                        <Meter.Value className="text-neutral-400" />
                    </div>
                    <div className={track}>
                        <Meter.Indicator className={fill} />
                    </div>
                </Meter>
                <button type="button" className={`${button} mt-4`} onClick={() => setUsed((n) => (n >= 95 ? 20 : n + 10))}>
                    Add files
                </button>
            </Demo>

            <Demo
                title="Password strength"
                description="A score from 0 to 4, read out as a word. The meter isn't live: the hint under the field is, through aria-describedby on the input."
                props={`<Meter value={score} max={4} low={2} high={3} optimum={4} valueText={strengths[score]}>`}
            >
                <label className="block max-w-sm text-sm">
                    New password
                    <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        aria-describedby="strength-hint"
                        className="mt-1 block w-full rounded border border-white/20 bg-transparent px-3 py-2"
                    />
                </label>
                <Meter value={score} max={4} low={2} high={3} optimum={4} valueText={strengths[score]} className="group mt-3 max-w-sm">
                    <div className="flex justify-between text-sm">
                        <Meter.Label>Strength</Meter.Label>
                        <Meter.Value className="text-neutral-400" />
                    </div>
                    <div className={track}>
                        <Meter.Indicator className={fill} />
                    </div>
                </Meter>
                <p id="strength-hint" className="mt-2 text-sm text-neutral-400">
                    Use 12 characters or more, mixing cases, digits and symbols.
                </p>
            </Demo>

            <Demo
                title="Vertical, with a render function"
                description="Meter.Indicator only sets width; set height from --meter-percent yourself for a vertical bar."
                props={`<Meter.Indicator style={{ width: '100%', height: 'var(--meter-percent)' }} />`}
            >
                <Meter value={3} max={4} aria-label="Battery" className="flex items-end gap-3">
                    <div className="flex h-24 w-8 items-end overflow-hidden rounded border border-white/30">
                        <Meter.Indicator className="bg-emerald-400" style={{ width: '100%', height: 'var(--meter-percent)' }} />
                    </div>
                    <Meter.Value className="text-sm text-neutral-400">{({ percent }) => `Battery ${percent}%`}</Meter.Value>
                </Meter>
            </Demo>
        </div>
    )
}
