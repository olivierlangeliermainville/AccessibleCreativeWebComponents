import { Tabs } from '../../../../components/Tabs'
import { ring } from '../../types'
import { sections } from '../shared'

export function Pills() {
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
