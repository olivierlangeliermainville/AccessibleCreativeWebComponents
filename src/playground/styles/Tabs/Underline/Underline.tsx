import { Tabs } from '../../../../components/Tabs'
import { ring } from '../../types'
import { sections } from '../shared'

export function Underline() {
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
