import { useState } from 'react'
import { Checkbox } from '../../../../components/Checkbox'
import { outline } from '../shared'

export function Checklist() {
    const [done, setDone] = useState([true, false, false, false])
    const tasks = ['Pick a font pairing', 'Write the alt text', 'Check colour contrast', 'Test with a screen reader']
    const count = done.filter(Boolean).length
    return (
        <div className="max-w-sm rounded-xl border border-white/10 p-5">
            <div className="flex items-baseline justify-between">
                <h3 id="tasks-title" className="font-semibold">
                    Launch checklist
                </h3>
                <span className="text-sm text-neutral-400">
                    {count} of {tasks.length} done
                </span>
            </div>
            <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full bg-emerald-400 transition-[width] duration-500" style={{ width: `${(count / tasks.length) * 100}%` }} />
            </div>
            <ul aria-labelledby="tasks-title" className="mt-4 space-y-1">
                {tasks.map((task, i) => (
                    <li key={task}>
                        <label className="group flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-white/5 has-[:checked]:text-neutral-500">
                            <Checkbox
                                checked={done[i]}
                                onCheckedChange={(on) => setDone(done.map((v, j) => (j === i ? on : v)))}
                                className={`size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-white/40 bg-clip-content p-[3px] transition-colors data-[state=checked]:border-emerald-400 data-[state=checked]:bg-emerald-400 ${outline}`}
                            />
                            <span className="relative">
                                {task}
                                {/* A line drawn across the text instead of text-decoration, so it can grow */}
                                <span
                                    aria-hidden="true"
                                    className="absolute inset-x-0 top-1/2 h-px origin-left scale-x-0 bg-current transition-transform duration-300 group-has-[:checked]:scale-x-100 rtl:origin-right"
                                />
                            </span>
                        </label>
                    </li>
                ))}
            </ul>
        </div>
    )
}
