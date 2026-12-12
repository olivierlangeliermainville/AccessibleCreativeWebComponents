import { Switch } from '../../../../components/Switch'
import { ring } from '../../types'

export function DayNight() {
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
