import { Switch } from '../../../../components/Switch'
import { ring } from '../../types'

export function Squish() {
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
