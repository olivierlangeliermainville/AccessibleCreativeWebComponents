import { Switch } from '../../components/Switch'
import { ring, type StyleDef } from './types'

function DayNight() {
    return (
        <div className="flex items-center gap-4">
            <label htmlFor="theme-switch">Dark theme</label>
            <Switch
                id="theme-switch"
                className={`group relative h-9 w-16 shrink-0 cursor-pointer overflow-hidden rounded-full bg-linear-to-b from-sky-300 to-sky-500 transition-[background-color] duration-500 data-[checked]:from-indigo-950 data-[checked]:to-slate-800 ${ring}`}
            >
                {/* Stars, only at night */}
                <span aria-hidden="true" className="absolute top-2 left-3 size-0.5 rounded-full bg-white opacity-0 transition-opacity duration-500 group-data-[checked]:opacity-100" />
                <span aria-hidden="true" className="absolute top-5 left-5 size-1 rounded-full bg-white opacity-0 transition-opacity delay-150 duration-500 group-data-[checked]:opacity-100" />
                <Switch.Thumb className="absolute top-1 left-1 size-7 rounded-full bg-amber-300 shadow-[0_0_12px_var(--color-amber-200)] transition-[translate,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.5,1.6,0.4,0.8)] data-[checked]:translate-x-7 data-[checked]:bg-slate-200 data-[checked]:shadow-[inset_-6px_-3px_0_var(--color-slate-400)] motion-reduce:transition-none rtl:right-1 rtl:left-auto rtl:data-[checked]:-translate-x-7" />
            </Switch>
        </div>
    )
}

function Squish() {
    return (
        <div className="space-y-3">
            {['Haptics', 'Sounds'].map((name, i) => (
                <div key={name} className="flex w-56 items-center justify-between">
                    <label htmlFor={`squish-${i}`}>{name}</label>
                    <Switch
                        id={`squish-${i}`}
                        defaultChecked={i === 0}
                        className={`group inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-white/15 p-1 transition-colors data-[checked]:bg-lime-400 ${ring}`}
                    >
                        {/* While pressed the thumb stretches toward where it is going */}
                        <Switch.Thumb className="h-5 w-5 rounded-full bg-white shadow transition-all duration-200 group-active:w-7 data-[checked]:translate-x-5 data-[checked]:group-active:translate-x-3 motion-reduce:transition-none rtl:data-[checked]:-translate-x-5 rtl:data-[checked]:group-active:-translate-x-3" />
                    </Switch>
                </div>
            ))}
        </div>
    )
}

export const switchStyles: StyleDef[] = [
    {
        slug: 'day-night',
        name: 'Day and night',
        kind: 'motion',
        summary: 'The sky darkens, stars come out and the sun bounces across and turns into a moon.',
        technique: [
            'Everything reacts to data-checked on the switch and its thumb, so there is no state to manage.',
            'The moon is the same circle as the sun with an inset shadow.',
            'The label is a real <label for>, so clicking “Dark theme” toggles it too.',
        ],
        Demo: DayNight,
    },
    {
        slug: 'squish',
        name: 'Squish',
        kind: 'motion',
        summary: 'The thumb stretches while you hold it down, like a drop of water about to move.',
        technique: [
            'group-active: widens the thumb while the pointer or Space is held.',
            'When checked, the stretched thumb moves back a little so it stays inside the track.',
        ],
        Demo: Squish,
    },
]
