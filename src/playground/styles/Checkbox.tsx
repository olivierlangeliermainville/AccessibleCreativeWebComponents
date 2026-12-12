import { useState } from 'react'
import { Checkbox } from '../../components/Checkbox'
import type { StyleDef } from './types'

const outline = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'

function DrawnBox(props: React.ComponentProps<typeof Checkbox>) {
    return (
        <span className="relative inline-flex size-6 shrink-0">
            <Checkbox
                className={`peer size-6 cursor-pointer appearance-none rounded-md border-2 border-white/40 transition-[background-color,border-color,scale] duration-200 data-[state=checked]:border-violet-400 data-[state=checked]:bg-violet-500 motion-safe:active:scale-90 ${outline}`}
                {...props}
            />
            {/* The tick is drawn by animating its stroke from fully dashed to solid */}
            <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute inset-0 text-white">
                <path
                    d="M6 12.5l4 4 8-9"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-300 ease-out peer-data-[state=checked]:[stroke-dashoffset:0] motion-reduce:transition-none"
                />
            </svg>
        </span>
    )
}

function Drawn() {
    return (
        <fieldset className="space-y-3">
            <legend className="mb-2 font-medium">Notify me about</legend>
            {['Comments', 'Mentions', 'New followers'].map((name, i) => (
                <label key={name} className="flex cursor-pointer items-center gap-3">
                    <DrawnBox defaultChecked={i === 1} />
                    {name}
                </label>
            ))}
        </fieldset>
    )
}

function Tasks() {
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

export const checkboxStyles: StyleDef[] = [
    {
        slug: 'drawn-tick',
        name: 'Drawn tick',
        kind: 'motion',
        summary: 'The box fills and the tick draws itself in one stroke.',
        technique: [
            'The tick is an SVG path with pathLength=1, so a dash of 1 hides it and an offset of 0 shows it all.',
            'It is a sibling of the real checkbox and reacts with peer-data-[state=checked].',
            'The input is the native one with appearance-none: Space, labels and forms work as usual.',
        ],
        Demo: Drawn,
    },
    {
        slug: 'checklist',
        name: 'Checklist',
        kind: 'look',
        summary: 'Round checkboxes in a task list. Done tasks fade and get struck through, and a bar tracks progress.',
        technique: [
            'The row reacts to its own checkbox with has-[:checked], so it needs no extra state.',
            'The strike is a line that scales across the text, so it can animate.',
            'The progress bar is decoration; the “2 of 4 done” text carries the same information.',
        ],
        Demo: Tasks,
    },
]
