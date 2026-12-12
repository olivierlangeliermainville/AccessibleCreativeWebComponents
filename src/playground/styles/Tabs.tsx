import { Tabs } from '../../components/Tabs'
import { ring, type StyleDef } from './types'

const sections = [
    { value: 'overview', label: 'Overview', content: 'Revenue is up 12% on last month, mostly from returning customers.' },
    { value: 'traffic', label: 'Traffic', content: 'Most visits come from search, then newsletters, then social.' },
    { value: 'goals', label: 'Goals', content: 'Two of three quarterly goals are on track.' },
]

function Underline() {
    return (
        <Tabs>
            <Tabs.List aria-label="Report" className="flex gap-2 border-b border-white/10">
                {sections.map(({ value, label }) => (
                    <Tabs.Tab
                        key={value}
                        value={value}
                        className={
                            'relative cursor-pointer px-3 py-2 text-neutral-400 transition-colors hover:text-white aria-selected:text-white ' +
                            'after:absolute after:inset-x-1 after:-bottom-px after:h-0.5 after:origin-center after:scale-x-0 after:rounded-full after:bg-emerald-400 ' +
                            `after:transition-transform after:duration-300 aria-selected:after:scale-x-100 motion-reduce:after:transition-none ${ring}`
                        }
                    >
                        {label}
                    </Tabs.Tab>
                ))}
            </Tabs.List>
            {sections.map(({ value, content }) => (
                <Tabs.Panel key={value} value={value} className={`py-5 text-neutral-300 motion-safe:animate-fade-up ${ring}`}>
                    <p>{content}</p>
                </Tabs.Panel>
            ))}
        </Tabs>
    )
}

function Pills() {
    return (
        <Tabs className="max-w-md">
            <Tabs.List aria-label="Report" className="inline-flex gap-1 rounded-full bg-white/10 p-1">
                {sections.map(({ value, label }) => (
                    <Tabs.Tab
                        key={value}
                        value={value}
                        className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium text-neutral-300 transition-colors hover:text-white aria-selected:bg-white aria-selected:text-black ${ring}`}
                    >
                        {label}
                    </Tabs.Tab>
                ))}
            </Tabs.List>
            {sections.map(({ value, label, content }) => (
                <Tabs.Panel key={value} value={value} className={`mt-4 rounded-2xl bg-white/5 p-5 ${ring}`}>
                    <h2 className="font-semibold">{label}</h2>
                    <p className="mt-1 text-neutral-400">{content}</p>
                </Tabs.Panel>
            ))}
        </Tabs>
    )
}

export const tabsStyles: StyleDef[] = [
    {
        slug: 'underline',
        name: 'Growing underline',
        kind: 'motion',
        summary: 'The chosen tab gets an underline that grows from its centre; the panel fades up.',
        technique: [
            'The underline is an ::after scaled from 0 to 1 with aria-selected:after:scale-x-100.',
            'Panels use the hidden attribute, so the fade replays every time one is shown.',
        ],
        Demo: Underline,
    },
    {
        slug: 'pills',
        name: 'Pills',
        kind: 'look',
        summary: 'Rounded tabs in a track, with the chosen one filled. A common look for dashboards.',
        technique: [
            'Only aria-selected decides the filled look, so it always matches what screen readers hear.',
            'Panels can take focus (Tab from the list goes into the panel), so they get a focus outline too.',
        ],
        Demo: Pills,
    },
]
